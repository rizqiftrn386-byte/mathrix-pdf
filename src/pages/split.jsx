import { useState } from "react";
import Navbar from "../components/Navbar";
import Dropzone from "../components/Dropzone";
import { splitPdfClient, triggerDownload } from "../services/pdfEngine";

export default function SplitPage() {
  const [pdfFile, setPdfFile] = useState(null);
  const [ranges, setRanges] = useState("1-3, 4-6");
  const [loading, setLoading] = useState(false);

  const handleSplit = async (e) => {
    e.preventDefault();
    if (!pdfFile) return alert("Pilih file PDF terlebih dahulu.");

    setLoading(true);
    try {
      const zipBytes = await splitPdfClient({ pdfFile, rangesStr: ranges });
      triggerDownload(
        zipBytes,
        `MATHrix_Split_${pdfFile.name.replace(/\.pdf$/i, "")}.zip`,
        "application/zip"
      );
    } catch (err) {
      alert(err.message || "Gagal memecah file PDF.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-10 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Split PDF (Partisi Halaman)</h1>
          <p className="text-sm text-slate-600">
            Bagi dokumen PDF menjadi beberapa file terpisah berdasarkan interval halaman dan unduh sekaligus dalam ZIP.
          </p>
        </div>

        <form onSubmit={handleSplit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <Dropzone file={pdfFile} onFileSelect={setPdfFile} />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Interval Partisi Halaman (pisahkan dengan koma)
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: 1-3, 4-10, 11-15"
              value={ranges}
              onChange={(e) => setRanges(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl transition disabled:opacity-50"
          >
            {loading ? "Mempartisi Dokumen..." : "Split PDF & Unduh ZIP"}
          </button>
        </form>
      </main>
    </div>
  );
}
