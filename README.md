# MATHrix — Management & Administration Tools for Academic PDF

Aplikasi web pengolahan dokumen PDF berbasis presisi matematis dan kriptografi SHA-256, siap dideploy di **Vercel**.

## Fitur Utama
1. **Tanda Tangan PDF & QR Hash (SHA-256):** Penempatan koordinat $(x, y)$ serta QR Code validasi anti-pemalsuan.
2. **Split PDF (Partisi Halaman):** Membagi dokumen menjadi himpunan bagian dan mengunduhnya dalam arsip ZIP.
3. **Penomoran Halaman Otomatis:** Mendukung opsi melewati halaman sampul (cover).
4. **Watermark Teks & Logo:** Transformasi rotasi diagonal $45^\circ$ simetris.
5. **Ekstrak & Hapus Halaman:** Operasi himpunan bagian ($A \subseteq S$) dan komplemen ($S \setminus A$).

## Cara Menjalankan Lokal
```bash
npm install
npm run dev
```
