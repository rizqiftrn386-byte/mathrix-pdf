import { useState } from "react";
import Navbar from "../components/Navbar";
import Dropzone from "../components/Dropzone";
import SignaturePad from "../components/SignaturePad";
import { signPdfClient, triggerDownload } from "../services/pdfEngine";

export default function SignPage() {
  const [pdfFile, setPdfFile] = useState(null);
  const [sigFile, setSigFile] = useState(null);
  const [signerName, setSignerName] = useState("");
  const [pageNum, setPageNum] = useState(1);
  const [coordX, setCoordX] = useState(350);
  const [coordY, setCoordY] = useState(620);
  const [loading, setLoading] = useState(false);
  const [hashResult, setHashResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!pdfFile || !sigFile || !signerName) {
      alert("Lengkapi file PDF, tanda tangan, dan nama penanda tangan.");
      return;
    }

    setLoading(true);
    setHashResult(null);
    try {
      const { bytes, meta } = await signPdfClient({
        pdfFile,
        sigFile,
        signerName,
        pageNum: Number(pageNum),
        x: Number(coordX),
        y: Number(coordY),
        baseVerifyUrl: `${window.location.origin}/verify`,
      });

      triggerDownload(bytes, `SIGNED_${pdfFile.name}`);
      setHashResult(meta);
    } catch (err) {
      alert(err.message || "Terjadi kesalahan saat menandatangani PDF.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tanda Tangan PDF & QR Hash (SHA-256)</h1>
          <p className="text-sm text-slate-600">
            Sematkan tanda tangan elektronik presisi beserta QR Code validasi kriptografi satu arah.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <Dropzone file={pdfFile} onFileSelect={setPdfFile} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nama Penanda Tangan / Dosen</label>
              <input
                type="text"
                required
                placeholder="Contoh: Dr. Budi Santoso, M.Si."
                value={signerName}
                onChange={(e) => setSignerName(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nomor Halaman Target</label>
              <input
                type="number"
                min={1}
                value={pageNum}
                onChange={(e) => setPageNum(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Koordinat X (Points, 0–595)</label>
              <input
                type="number"
                value={coordX}
                onChange={(e) => setCoordX(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Koordinat Y (Points, 0–842)</label>
              <input
                type="number"
                value={coordY}
                onChange={(e) => setCoordY(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm bg-white"
              />
            </div>
            <p className="col-span-2 text-xs text-slate-500">
              *Standar kertas A4 berukuran 595 × 842 points. Pojok kanan bawah sekitar X=350, Y=620.
            </p>
          </div>

          <SignaturePad onSignatureReady={setSigFile} />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl transition disabled:opacity-50"
          >
            {loading ? "Memproses Kriptografi & PDF..." : "Tanda Tangani & Unduh PDF"}
          </button>
        </form>

        {hashResult && (
          <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-5 space-y-2">
            <p className="text-emerald-800 font-bold text-sm">✓ Dokumen Berhasil Disahkan (Q.E.D.)</p>
            <p className="text-xs text-slate-700">
              <strong>ID Verifikasi Pendek:</strong>{" "}
              <span className="font-mono bg-white px-2 py-0.5 rounded border">{hashResult.shortId}</span>
            </p>
            <p className="text-xs text-slate-600 break-all font-mono">
              <strong>SHA-256:</strong> {hashResult.hash}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
