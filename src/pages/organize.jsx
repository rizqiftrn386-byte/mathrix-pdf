import { useState } from "react";
import Navbar from "../components/Navbar";
import Dropzone from "../components/Dropzone";
import { organizePagesClient, triggerDownload } from "../services/pdfEngine";

export default function OrganizePage() {
  const [pdfFile, setPdfFile] = useState(null);
  const [pages, setPages] = useState("1, 3, 5-7");
  const [mode, setMode] = useState("extract");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!pdfFile) return alert("Pilih file PDF terlebih dahulu.");

    setLoading(true);
    try {
      const pdfBytes = await organizePagesClient({
        pdfFile,
        pagesStr: pages,
        mode,
      });
      const prefix = mode === "extract" ? "EXTRACTED" : "CLEANED";
      triggerDownload(pdfBytes, `${prefix}_${pdfFile.name}`);
    } catch (err) {
      alert(err.message || "Gagal memproses halaman.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-10 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Ekstrak & Hapus Halaman</h1>
          <p className="text-sm text-slate-600">
            Pilih himpunan halaman tertentu untuk diambil (Ekstrak) atau dibuang (Komplemen) dari dokumen.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <Dropzone file={pdfFile} onFileSelect={setPdfFile} />

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMode("extract")}
              className={`py-2.5 px-4 rounded-xl text-sm font-semibold border transition ${
                mode === "extract"
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
              }`}
            >
              Ekstrak Halaman (A ⊆ S)
            </button>
            <button
              type="button"
              onClick={() => setMode("delete")}
              className={`py-2.5 px-4 rounded-xl text-sm font-semibold border transition ${
                mode === "delete"
                  ? "bg-rose-600 text-white border-rose-600"
                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
              }`}
            >
              Hapus Halaman (S \ A)
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Daftar Nomor Halaman Target
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: 1, 2, 5-8"
              value={pages}
              onChange={(e) => setPages(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-xl transition disabled:opacity-50"
          >
            {loading
              ? "Memproses..."
              : mode === "extract"
              ? "Ekstrak Halaman & Unduh PDF"
              : "Hapus Halaman & Unduh PDF"}
          </button>
        </form>
      </main>
    </div>
  );
}
