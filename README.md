# LangitKas — Aplikasi Pencatatan Keuangan

Aplikasi web pencatatan keuangan rumah tangga yang ringan, mobile-first dengan navigasi bawah (*bottom navigation bar*), tema biru pastel/biru langit, dan menggunakan **Google Spreadsheet + Google Apps Script** sebagai database gratis.

## Teknologi
- **Alpine.js**
- **Tailwind CSS** (dikompilasi lokal ke `dist/tailwind.css`, tanpa CDN)
- **Chart.js** (grafik donat kategori & tren 6 bulan)
- **Lucide Icons** & Google Fonts (**Plus Jakarta Sans**)
- **Google Apps Script** (`Code.gs`) + **Google Spreadsheet**

## Pengembangan Tampilan (Tailwind CSS)
Hasil build `dist/tailwind.css` sudah disertakan di repository sehingga GitHub Pages / Cloudflare Pages tetap bisa jalan langsung tanpa build step. Jika nanti Anda menambah class Tailwind baru di `index.html` atau `app.js`, jalankan:
```bash
npm install
npm run build:css
```

## Setup Google Sheets & Apps Script
1. Buat **Google Spreadsheet** baru (misal: `LangitKas Database`).
2. Di menu atas, buka **Extensions → Apps Script**.
3. Hapus kode bawaan di `Code.gs`, lalu salin seluruh isi file [`Code.gs`](./Code.gs) dari repository ini.
4. *(Opsional, disarankan)* Isi `API_PIN` di baris atas `Code.gs`, misalnya `const API_PIN = '123456';`.
5. Simpan (`Ctrl+S`), lalu klik **Deploy → New deployment**:
   - **Select type**: `Web app`
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
6. Klik **Deploy**, berikan izin akses akun Google Anda, lalu **salin URL Web App** (`https://script.google.com/macros/s/.../exec`).
7. Buka aplikasi **LangitKas** → tab **Setelan → Koneksi Google Sheets**:
   - Tempel **URL Web App Apps Script**.
   - Masukkan **PIN** yang sama (kosongkan jika `API_PIN` kosong).
   - Klik **Hubungkan & Sinkronkan**.
   - Sheet `Transaksi`, `Dompet`, `Kategori`, dan `Settings` akan dibuat **otomatis** di Spreadsheet Anda.

> **Catatan:** Data demo bawaan hanya tersimpan di `localStorage` browser (`langitkas_demo_v1`) dan **tidak akan** dikirim ke Google Sheet saat pertama kali terhubung.

## Hosting Gratis
- **GitHub Pages**: Buka *Settings → Pages* di repo ini, pilih branch `main` dan folder `/ (root)`.
- **Cloudflare Pages**: Hubungkan repo GitHub ini di Cloudflare Pages tanpa build command (`Output directory`: `/`).

## Pasang di HP (PWA)
Buka URL aplikasi di Chrome (Android) atau Safari (iPhone), lalu pilih **Add to Home Screen** agar tampil *full-screen* seperti aplikasi native.
