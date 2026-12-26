# E-Katalog UMKM Desa Jahiang

Portal informasi dan e-katalog digital **UMKM Desa Jahiang**, Kecamatan Salawu, Kabupaten Tasikmalaya, Jawa Barat. Dikembangkan sebagai program utama **KKN Tematik Kelompok 130 Universitas Siliwangi 2026**.

**Live Website:** https://katalog-umkm-jahiang.vercel.app

---

## Fitur Utama

- **100% Web Statis (Landing Page + E-Katalog)** — cepat, ringan, tanpa backend/database/panel admin.
- **Pencarian & Filter Real-Time** — cari berdasarkan nama usaha, produk, pemilik, atau dusun; filter berdasarkan **kategori**, **dusun**, dan **Unggulan**; urutkan berdasarkan **Unggulan**, **Nama (A–Z)**, atau **Harga Termurah**.
- **Detail Produk & Galeri Multi-Foto** — modal detail (tampil sebagai *bottom sheet* di mobile) dengan animasi halus, dukungan galeri geser/keyboard, info akun TikTok, tombol **Saluran WhatsApp**, **Shopee**, **TikTok Shop**, **Google Maps**, dan **Bagikan / Salin Tautan** (`?umkm=<id>`).
- **Sebaran 5 Dusun & Peta Desa** — tampilan master-detail untuk Dusun Jahiang, Wanasari, Mekarjaya, Sindangpalay, dan Cikareo beserta embed Google Maps.
- **Identitas Resmi Desa** — menampilkan logo resmi Desa Jahiang berdampingan dengan logo KKN 130 Desa Jahiang.
- **Aksesibel & Responsif** — standar warna WCAG AA, target sentuh minimal `44px`, navigasi keyboard (`Escape`, `Tab` focus trap, `ArrowLeft`/`ArrowRight` galeri), dan dukungan `prefers-reduced-motion`.

---

## Keamanan (Ramah Desa Minim Tenaga IT)

Situs ini sengaja dirancang **statis murni** agar bebas dari celah umum website dinamis (seperti brute-force login, injeksi SQL, upload webshell, atau penyisipan spam/judi online):

- Tidak ada backend, database, login admin, form simpan data, atau upload file.
- **HTTP Security Headers ketat** di `vercel.json` dan `public/_headers` (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Strict-Transport-Security`).
- Iframe Google Maps dibatasi dengan atribut `sandbox` ketat.
- Validasi otomatis di `src/data/umkmData.ts`:
  - `getSafeHttpsUrl()` hanya mengizinkan tautan eksternal valid berprotokol `https://`.
  - `normalizeWhatsAppPhone()` membersihkan karakter non-angka dan mengubah awalan `08...` menjadi `628...`.

> **Catatan keamanan operasional:** aktifkan **2FA** pada akun GitHub dan Vercel/Cloudflare yang terhubung ke repository ini, dan pastikan domain/subdomain selalu terjaga.

---

## Struktur Proyek

```text
├── public/
│   ├── _headers                    # Security headers (Cloudflare Pages / Netlify)
│   ├── favicon.png                 # Favicon KKN 130
│   ├── og-image.jpg                # Gambar preview saat dibagikan
│   └── images/
│       ├── logo-desa-jahiang.png   # Logo resmi Desa Jahiang
│       └── logo-kkn130.png         # Logo KKN 130 Desa Jahiang
├── src/
│   ├── assets/images/              # Foto produk & logo UMKM (teroptimasi Vite)
│   ├── components/                 # Komponen UI (Navbar, Hero, Catalog, Modal, dll.)
│   ├── data/
│   │   └── umkmData.ts             # Pusat seluruh data UMKM, dusun, kategori, dan kontak
│   ├── App.tsx
│   ├── index.css                   # Token tema Tailwind CSS v4 & animasi
│   └── main.tsx
├── index.html
├── package.json
├── vercel.json                     # Konfigurasi build & security headers (Vercel)
└── vite.config.ts
```

---

## Menjalankan Secara Lokal

Prasyarat: **Node.js** (disarankan versi 20+).

```bash
# Install dependensi
npm install

# Jalankan server pengembangan (http://localhost:3000)
npm run dev

# Cek TypeScript (strict mode)
npm run lint

# Build produksi ke folder dist/
npm run build

# Hapus hasil build dist/
npm run clean
```

---

## Panduan Mengelola Data UMKM

Seluruh data dikelola dari satu file: **`src/data/umkmData.ts`**.

1. Simpan foto baru di `src/assets/images/` (disarankan ukuran teroptimasi `~800–960px`, `<150 KB`).
2. Import gambar di bagian atas `src/data/umkmData.ts`, lalu tambahkan atau edit entri di `UMKM_LIST`:
   - Gunakan `fotoFit: 'cover'` untuk **foto produk** agar mengisi penuh kartu.
   - Gunakan `fotoFit: 'contain'` untuk **logo/emblem kotak** agar teksnya tidak terpotong.
   - Gunakan `galeri: [foto2, foto3]` (opsional) jika UMKM memiliki lebih dari satu foto.
   - Gunakan `whatsappChannelUrl` (opsional) untuk tautan Saluran WhatsApp.
   - Gunakan `tiktokName` (opsional) untuk menampilkan nama akun TikTok bila belum memiliki tautan toko TikTok Shop.
3. Simpan perubahan, lalu `git push` ke branch `main`.

> **Aset siap pakai (belum masuk katalog):** `src/assets/images/anyaman-bambu-asli.jpg` sudah disiapkan dan dioptimasi, tinggal di-import ke `UMKM_LIST` saat data perajinnya sudah lengkap.

---

## Deployment

Repository ini terhubung langsung ke **Vercel** pada branch **`main`**:

- Setiap `git push` ke `main` otomatis memicu build (`npm run build`, output `dist/`) dan memperbarui situs di https://katalog-umkm-jahiang.vercel.app.
- Alternatif hosting statis gratis lain yang didukung: **Cloudflare Pages** / **Netlify** (sudah dilengkapi `public/_headers`).

---

## Catatan Branch

- **`main`** — Versi produksi **100% statis** (fokus landing page & e-katalog frontend).
- **`feature/admin-dashboard`** — Eksperimen opsional (tidak di-deploy ke produksi).

---

© 2026 Portal Informasi UMKM Desa Jahiang · KKN Tematik Kelompok 130 Universitas Siliwangi.
