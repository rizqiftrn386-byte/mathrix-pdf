import { PDFDocument, rgb, degrees, StandardFonts } from "pdf-lib";
import JSZip from "jszip";
import QRCode from "qrcode";

/**
 * Helper untuk mengunduh file Uint8Array / Blob langsung di browser
 */
export function triggerDownload(dataBytes, filename, mimeType = "application/pdf") {
  const blob = new Blob([dataBytes], { type: mimeType });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

/**
 * Generator SHA-256 Hash menggunakan Web Crypto API bawaan browser
 */
export async function generateDocumentHash(arrayBuffer, signerName) {
  const timestamp = new Date().toISOString();
  const encoder = new TextEncoder();
  const metaBytes = encoder.encode(`|${signerName}|${timestamp}`);

  const combined = new Uint8Array(arrayBuffer.byteLength + metaBytes.byteLength);
  combined.set(new Uint8Array(arrayBuffer), 0);
  combined.set(metaBytes, arrayBuffer.byteLength);

  const hashBuffer = await crypto.subtle.digest("SHA-256", combined);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  const shortId = hashHex.slice(0, 12).toUpperCase();

  const record = {
    hash: hashHex,
    shortId,
    signer: signerName,
    timestamp,
  };

  // Simpan di localStorage browser untuk simulasi verifikasi lokal
  if (typeof window !== "undefined") {
    try {
      const existing = JSON.parse(localStorage.getItem("mathrix_signatures") || "{}");
      existing[shortId] = record;
      localStorage.setItem("mathrix_signatures", JSON.stringify(existing));
    } catch (e) {
      console.warn("Gagal menyimpan log verifikasi lokal:", e);
    }
  }

  return record;
}

/**
 * Fitur 1: Tanda Tangan PDF + QR Code Validasi SHA-256
 */
export async function signPdfClient({
  pdfFile,
  sigFile,
  signerName,
  pageNum = 1,
  x = 350,
  y = 620,
  width = 120,
  height = 60,
  baseVerifyUrl,
}) {
  const pdfBuffer = await pdfFile.arrayBuffer();
  const sigBuffer = await sigFile.arrayBuffer();

  const hashMeta = await generateDocumentHash(pdfBuffer, signerName);
  hashMeta.filename = pdfFile.name;

  // Update record dengan nama file
  if (typeof window !== "undefined") {
    const existing = JSON.parse(localStorage.getItem("mathrix_signatures") || "{}");
    existing[hashMeta.shortId] = hashMeta;
    localStorage.setItem("mathrix_signatures", JSON.stringify(existing));
  }

  const verifyLink = `${baseVerifyUrl}?id=${hashMeta.shortId}&signer=${encodeURIComponent(
    signerName
  )}&ts=${encodeURIComponent(hashMeta.timestamp)}&hash=${hashMeta.hash}`;

  const qrDataUrl = await QRCode.toDataURL(verifyLink, {
    margin: 1,
    width: 150,
    errorCorrectionLevel: "M",
  });
  const qrImageBytes = await fetch(qrDataUrl).then((res) => res.arrayBuffer());

  const pdfDoc = await PDFDocument.load(pdfBuffer);
  const pages = pdfDoc.getPages();
  if (pageNum < 1 || pageNum > pages.length) {
    throw new Error(`Nomor halaman tidak valid (dokumen memiliki ${pages.length} halaman).`);
  }

  const page = pages[pageNum - 1];
  const { width: pageWidth, height: pageHeight } = page.getSize();

  // Embed gambar tanda tangan (PNG atau JPG)
  let sigImage;
  if (sigFile.type === "image/jpeg" || sigFile.type === "image/jpg") {
    sigImage = await pdfDoc.embedJpg(sigBuffer);
  } else {
    sigImage = await pdfDoc.embedPng(sigBuffer);
  }

  // Konversi koordinat Y dari sistem top-left ke bottom-left standar PDF
  const pdfY = pageHeight - y - height;
  page.drawImage(sigImage, {
    x: Number(x),
    y: Math.max(10, pdfY),
    width: Number(width),
    height: Number(height),
  });

  // Embed QR Code di pojok kanan bawah halaman
  const qrImage = await pdfDoc.embedPng(qrImageBytes);
  const qrSize = 55;
  const margin = 25;

  page.drawImage(qrImage, {
    x: pageWidth - qrSize - margin,
    y: margin + 10,
    width: qrSize,
    height: qrSize,
  });

  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  page.drawText(`MATHrix ID: ${hashMeta.shortId}`, {
    x: pageWidth - qrSize - margin - 5,
    y: margin,
    size: 6.5,
    font,
    color: rgb(0.3, 0.3, 0.3),
  });

  const signedBytes = await pdfDoc.save();
  return { bytes: signedBytes, meta: hashMeta };
}

/**
 * Helper parsing interval halaman seperti "1-3, 4-6"
 */
function parseRanges(rangeStr) {
  const ranges = [];
  for (const rawPart of rangeStr.split(",")) {
    const part = rawPart.trim();
    if (!part) continue;
    if (part.includes("-")) {
      const [s, e] = part.split("-").map((n) => parseInt(n.trim(), 10));
      if (isNaN(s) || isNaN(e)) throw new Error(`Format rentang tidak valid: ${part}`);
      ranges.push([s, e]);
    } else {
      const num = parseInt(part, 10);
      if (isNaN(num)) throw new Error(`Nomor halaman tidak valid: ${part}`);
      ranges.push([num, num]);
    }
  }
  return ranges;
}

/**
 * Helper parsing daftar halaman seperti "1, 3, 5-7"
 */
function parsePageList(pagesStr) {
  const pageSet = new Set();
  for (const rawPart of pagesStr.split(",")) {
    const part = rawPart.trim();
    if (!part) continue;
    if (part.includes("-")) {
      const [s, e] = part.split("-").map((n) => parseInt(n.trim(), 10));
      if (isNaN(s) || isNaN(e) || s > e) throw new Error(`Rentang tidak valid: ${part}`);
      for (let p = s; p <= e; p++) pageSet.add(p);
    } else {
      const num = parseInt(part, 10);
      if (isNaN(num)) throw new Error(`Nomor tidak valid: ${part}`);
      pageSet.add(num);
    }
  }
  return Array.from(pageSet).sort((a, b) => a - b);
}

/**
 * Fitur 2: Split PDF (Partisi Halaman -> ZIP)
 */
export async function splitPdfClient({ pdfFile, rangesStr }) {
  const pdfBuffer = await pdfFile.arrayBuffer();
  const srcDoc = await PDFDocument.load(pdfBuffer);
  const totalPages = srcDoc.getPageCount();
  const ranges = parseRanges(rangesStr);

  if (ranges.length === 0) {
    throw new Error("Masukkan minimal satu rentang halaman.");
  }

  const zip = new JSZip();

  for (let idx = 0; idx < ranges.length; idx++) {
    const [start, end] = ranges[idx];
    if (start < 1 || end > totalPages || start > end) {
      throw new Error(`Rentang ${start}-${end} di luar jumlah halaman dokumen (1-${totalPages}).`);
    }

    const partDoc = await PDFDocument.create();
    const indices = [];
    for (let p = start - 1; p <= end - 1; p++) indices.push(p);

    const copiedPages = await partDoc.copyPages(srcDoc, indices);
    copiedPages.forEach((page) => partDoc.addPage(page));

    const partBytes = await partDoc.save();
    zip.file(`MATHrix_part_${idx + 1}_hal_${start}-${end}.pdf`, partBytes);
  }

  return await zip.generateAsync({ type: "uint8array" });
}

/**
 * Fitur 3: Penomoran Halaman Otomatis
 */
export async function addPageNumbersClient({
  pdfFile,
  position = "bottom-center",
  startNumber = 1,
  skipFirstPage = true,
  formatStr = "Halaman {num} dari {total}",
}) {
  const pdfBuffer = await pdfFile.arrayBuffer();
  const pdfDoc = await PDFDocument.load(pdfBuffer);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const pages = pdfDoc.getPages();
  const totalPages = pages.length;

  pages.forEach((page, i) => {
    if (skipFirstPage && i === 0) return;

    const currentNum = Number(startNumber) + (skipFirstPage ? i - 1 : i);
    const displayTotal = skipFirstPage ? totalPages - 1 : totalPages;
    const label = formatStr
      .replace("{num}", String(currentNum))
      .replace("{total}", String(displayTotal));

    const { width } = page.getSize();
    const textWidth = font.widthOfTextAtSize(label, 10);
    let x = (width - textWidth) / 2;

    if (position === "bottom-left") x = 40;
    if (position === "bottom-right") x = width - textWidth - 40;

    page.drawText(label, {
      x,
      y: 28,
      size: 10,
      font,
      color: rgb(0.2, 0.2, 0.2),
    });
  });

  return await pdfDoc.save();
}

/**
 * Fitur 4: Watermark Teks Diagonal atau Logo
 */
export async function applyWatermarkClient({
  pdfFile,
  text = "DRAF SKRIPSI - MATHrix",
  opacity = 0.25,
  logoFile = null,
}) {
  const pdfBuffer = await pdfFile.arrayBuffer();
  const pdfDoc = await PDFDocument.load(pdfBuffer);
  const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const pages = pdfDoc.getPages();

  let logoImage = null;
  if (logoFile) {
    const logoBuffer = await logoFile.arrayBuffer();
    if (logoFile.type === "image/jpeg" || logoFile.type === "image/jpg") {
      logoImage = await pdfDoc.embedJpg(logoBuffer);
    } else {
      logoImage = await pdfDoc.embedPng(logoBuffer);
    }
  }

  pages.forEach((page) => {
    const { width, height } = page.getSize();

    if (logoImage) {
      const logoW = 180;
      const logoH = 180;
      page.drawImage(logoImage, {
        x: (width - logoW) / 2,
        y: (height - logoH) / 2,
        width: logoW,
        height: logoH,
        opacity: Number(opacity),
      });
    } else if (text) {
      const fontSize = 32;
      const textWidth = font.widthOfTextAtSize(text, fontSize);
      // Penempatan terpusat dengan rotasi 45 derajat
      const angleRad = (45 * Math.PI) / 180;
      const offsetX = (textWidth / 2) * Math.cos(angleRad);
      const offsetY = (textWidth / 2) * Math.sin(angleRad);

      page.drawText(text, {
        x: width / 2 - offsetX,
        y: height / 2 - offsetY,
        size: fontSize,
        font,
        color: rgb(0.45, 0.45, 0.45),
        opacity: Number(opacity),
        rotate: degrees(45),
      });
    }
  });

  return await pdfDoc.save();
}

/**
 * Fitur 5: Ekstrak & Hapus Halaman (Himpunan Bagian & Komplemen)
 */
export async function organizePagesClient({ pdfFile, pagesStr, mode = "extract" }) {
  const pdfBuffer = await pdfFile.arrayBuffer();
  const srcDoc = await PDFDocument.load(pdfBuffer);
  const totalPages = srcDoc.getPageCount();
  const targetPages = parsePageList(pagesStr);

  const validIndices = targetPages
    .filter((p) => p >= 1 && p <= totalPages)
    .map((p) => p - 1);

  if (validIndices.length === 0) {
    throw new Error(`Nomor halaman di luar jangkauan dokumen (1-${totalPages}).`);
  }

  let selectedIndices = [];
  if (mode === "extract") {
    selectedIndices = validIndices;
  } else if (mode === "delete") {
    const deleteSet = new Set(validIndices);
    for (let i = 0; i < totalPages; i++) {
      if (!deleteSet.has(i)) selectedIndices.push(i);
    }
    if (selectedIndices.length === 0) {
      throw new Error("Tidak dapat menghapus seluruh halaman dokumen.");
    }
  }

  const outDoc = await PDFDocument.create();
  const copiedPages = await outDoc.copyPages(srcDoc, selectedIndices);
  copiedPages.forEach((p) => outDoc.addPage(p));

  return await outDoc.save();
}
