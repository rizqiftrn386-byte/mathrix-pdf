import { useState } from "react";
import Navbar from "../components/Navbar";
import Dropzone from "../components/Dropzone";
import { addPageNumbersClient, triggerDownload } from "../services/pdfEngine";

export default function PageNumberPage() {
  const [pdfFile, setPdfFile] = useState(null);
  const [position, setPosition] = useState("bottom-center");
  const [startNumber, setStartNumber] = useState(1);
  const [skipFirstPage, setSkipFirstPage] = useState(true);
  const [formatStr, setFormatStr] = useState("Halaman {num} dari {total}");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!pdfFile) return alert("Pilih file PDF terlebih dahulu.");

    setLoading(true);
    try {
      const pdfBytes = await addPageNumbersClient({
        pdfFile,
        position,
        startNumber,
        skipFirstPage,
        formatStr,
      });
      triggerDownload(pdfBytes, `NUMBERED_${pdfFile.name}`);
    } catch (err) {
      alert(err.message || "Gagal menambahkan nomor halaman.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-10 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Penomoran Halaman Otomatis</h1>
          <p className="text-sm text-slate-600">
            Atur posisi dan format indeks halaman dokumen akademik dengan cepat.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <Dropzone file={pdfFile} onFileSelect={setPdfFile} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Posisi Nomor</label>
              <select
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                <option value="bottom-center">Bawah Tengah</option>
                <option value="bottom-right">Bawah Kanan</option>
                <option value="bottom-left">Bawah Kiri</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Mulai dari Angka</label>
              <input
                type="number"
                min={1}
                value={startNumber}
                onChange={(e) => setStartNumber(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Format Teks Penomoran</label>
            <input
              type="text"
              value={formatStr}
              onChange={(e) => setFormatStr(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
            />
            <p className="text-xs text-slate-400 mt-1">
              Gunakan <code>{"{num}"}</code> untuk nomor halaman dan <code>{"{total}"}</code> untuk total halaman.
            </p>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={skipFirstPage}
              onChange={(e) => setSkipFirstPage(e.target.checked)}
              className="rounded text-indigo-600"
            />
            Lewati halaman pertama (Halaman Sampul / Cover Skripsi)
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl transition disabled:opacity-50"
          >
            {loading ? "Menambahkan Nomor..." : "Terapkan Nomor Halaman"}
          </button>
        </form>
      </main>
    </div>
  );
}
