import Link from "next/link";
import { useRouter } from "next/router";

const NAV_ITEMS = [
  { href: "/sign", label: "Tanda Tangan" },
  { href: "/split", label: "Split PDF" },
  { href: "/page-number", label: "No. Halaman" },
  { href: "/watermark", label: "Watermark" },
  { href: "/organize", label: "Ekstrak/Hapus" },
  { href: "/verify", label: "Verifikasi QR" },
];

export default function Navbar() {
  const router = useRouter();

  return (
    <nav className="bg-slate-900 text-white shadow-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <span className="bg-indigo-600 text-white px-2 py-0.5 rounded font-mono text-lg">
            ∑
          </span>
          <span>
            MATH<span className="text-indigo-400">rix</span>
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-1 sm:gap-2 text-sm">
          {NAV_ITEMS.map((item) => {
            const isActive = router.pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 rounded-lg transition ${
                  isActive
                    ? "bg-indigo-600 text-white font-medium"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
