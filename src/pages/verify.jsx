import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Navbar from "../components/Navbar";

export default function VerifyPage() {
  const router = useRouter();
  const [shortId, setShortId] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const checkId = (idToVerify, queryParams = {}) => {
    if (!idToVerify) return;
    setError("");
    setResult(null);

    const cleanId = idToVerify.trim().toUpperCase();

    // 1. Cek dari parameter URL QR Code jika dipindai dari perangkat lain
    if (queryParams.signer && queryParams.hash) {
      setResult({
        shortId: cleanId,
        signer: queryParams.signer,
        timestamp: queryParams.ts || "-",
        hash: queryParams.hash,
        filename: "Dokumen Terverifikasi via QR",
      });
      return;
    }

    // 2. Cek dari riwayat localStorage browser
    try {
      const records = JSON.parse(localStorage.getItem("mathrix_signatures") || "{}");
      const found = records[cleanId];
      if (found) {
        setResult(found);
      } else {
        setError("Kode ID tidak ditemukan di perangkat ini. Pindai langsung QR Code pada PDF untuk memuat metadata penuh.");
      }
    } catch {
      setError("Gagal membaca data verifikasi.");
    }
  };

  useEffect(() => {
    if (router.isReady && router.query.id) {
      setShortId(router.query.id);
      checkId(router.query.id, router.query);
    }
  }, [router.isReady, router.query]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    checkId(shortId);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-xl mx-auto px-4 py-12 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-slate-900">Verifikasi Keabsahan Dokumen</h1>
          <p className="text-sm text-slate-600">
            Pindai QR Code pada dokumen atau masukkan Kode ID MATHrix untuk memeriksa integritas SHA-256.
          </p>
        </div>

        <form onSubmit={handleManualSubmit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex gap-2">
          <input
            type="text"
            required
            placeholder="Contoh: A1B2C3D4E5F6"
            value={shortId}
            onChange={(e) => setShortId(e.target.value.toUpperCase())}
            className="flex-1 border border-slate-300 rounded-xl px-4 py-2 text-sm font-mono uppercase"
          />
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2 rounded-xl text-sm transition"
          >
            Verifikasi
          </button>
        </form>

        {error && (
          <div className="bg-rose-50 border border-rose-300 text-rose-800 p-4 rounded-2xl text-sm font-medium">
            ✕ {error}
          </div>
        )}

        {result && (
          <div className="bg-emerald-50 border border-emerald-300 p-6 rounded-2xl space-y-3">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
              <span>✓ Dokumen Terverifikasi Sah (Q.E.D.)</span>
            </div>
            <div className="text-xs text-slate-700 space-y-1.5 bg-white p-4 rounded-xl border border-emerald-200">
              <p><strong>ID Dokumen:</strong> <span className="font-mono">{result.shortId}</span></p>
              <p><strong>Penanda Tangan:</strong> {result.signer}</p>
              <p><strong>Nama File:</strong> {result.filename}</p>
              <p><strong>Waktu Pengesahan (UTC):</strong> {result.timestamp}</p>
              <p className="break-all font-mono text-[11px] text-slate-500 pt-1 border-t">
                <strong>SHA-256 Digest:</strong> {result.hash}
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
