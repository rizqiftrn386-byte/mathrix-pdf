import { useState } from "react";
import Navbar from "../components/Navbar";
import Dropzone from "../components/Dropzone";
import { applyWatermarkClient, triggerDownload } from "../services/pdfEngine";

export default function WatermarkPage() {
  const [pdfFile, setPdfFile] = useState(null);
  const [text, setText] = useState("DRAF SKRIPSI - JURUSAN MATEMATIKA");
  const [opacity, setOpacity] = useState(0.25);
  const [logoFile, setLogoFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!pdfFile) return alert("Pilih file PDF terlebih dahulu.");

    setLoading(true);
    try {
      const pdfBytes = await applyWatermarkClient({
        pdfFile,
        text,
        opacity,
        logoFile,
      });
      triggerDownload(pdfBytes, `WATERMARKED_${pdfFile.name}`);
    } catch (err) {
      alert(err.message || "Gagal menerapkan watermark.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-10 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Watermark PDF (Teks & Logo)</h1>
          <p className="text-sm text-slate-600">
            Sisipkan teks watermark diagonal 45° atau logo kampus di seluruh halaman dokumen.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <Dropzone file={pdfFile} onFileSelect={setPdfFile} />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Teks Watermark Diagonal</label>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={Boolean(logoFile)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm disabled:bg-slate-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Transparansi (Opacity): <span className="font-mono">{opacity}</span>
            </label>
            <input
              type="range"
              min="0.05"
              max="0.8"
              step="0.05"
              value={opacity}
              onChange={(e) => setOpacity(e.target.value)}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Atau Gunakan Gambar Logo (Opsional, PNG/JPG):
            </label>
            <input
              type="file"
              accept="image/png, image/jpeg"
              onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
              className="text-sm text-slate-600"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl transition disabled:opacity-50"
          >
            {loading ? "Memasang Watermark..." : "Terapkan Watermark & Unduh"}
          </button>
        </form>
      </main>
    </div>
  );
}
