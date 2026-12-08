import Link from "next/link";
import Navbar from "../components/Navbar";

const FEATURES = [
  {
    href: "/sign",
    symbol: "∫",
    title: "Tanda Tangan PDF & QR Hash",
    desc: "Bubuhkan tanda tangan digital dengan koordinat matriks (x,y) serta QR validasi SHA-256 anti-pemalsuan.",
  },
  {
    href: "/split",
    symbol: "⊔",
    title: "Split PDF (Partisi Halaman)",
    desc: "Pecah dokumen menjadi beberapa himpunan bagian (partisi) berdasarkan rentang halaman tertentu.",
  },
  {
    href: "/page-number",
    symbol: "ℕ",
    title: "Penomoran Halaman Otomatis",
    desc: "Tambahkan indeks nomor halaman otomatis dengan opsi melewati halaman sampul (cover) skripsi.",
  },
  {
    href: "/watermark",
    symbol: "⊗",
    title: "Watermark Teks & Logo",
    desc: "Lindungi draf penelitian dengan watermark diagonal simetris berbasis transformasi rotasi matriks.",
  },
  {
    href: "/organize",
    symbol: "∖",
    title: "Ekstrak & Hapus Halaman",
    desc: "Ambil subhimpunan halaman penting atau hapus halaman lampiran menggunakan operasi komplemen.",
  },
  {
    href: "/verify",
    symbol: "≡",
    title: "Verifikasi Keaslian (Q.E.D.)",
    desc: "Validasi integritas dan keabsahan dokumen yang telah ditandatangani menggunakan QR Code / ID Hash.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <header className="max-w-5xl mx-auto px-4 pt-14 pb-10 text-center space-y-4">
        <span className="inline-block bg-indigo-100 text-indigo-800 text-xs font-semibold px-3 py-1 rounded-full">
          Smart Academic Document Tools • Matematika
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
          Kelola Dokumen Akademik dengan Presisi <span className="text-indigo-600">MATHrix</span>
        </h1>
        <p className="text-slate-600 max-w-2xl mx-auto text-base sm:text-lg">
          Management & Administration Tools for Academic PDF. Solusi lengkap untuk pengesahan lembar skripsi, partisi jurnal, penomoran, hingga proteksi dokumen kampus.
        </p>
      </header>

      <main className="max-w-5xl mx-auto px-4 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feat) => (
            <Link
              key={feat.href}
              href={feat.href}
              className="group bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-indigo-400 transition flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-mono text-2xl font-bold group-hover:bg-indigo-600 group-hover:text-white transition">
                  {feat.symbol}
                </div>
                <h2 className="text-lg font-bold text-slate-800 group-hover:text-indigo-600 transition">
                  {feat.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
              </div>
              <div className="mt-6 text-xs font-semibold text-indigo-600 flex items-center gap-1">
                Buka Alat <span>→</span>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
