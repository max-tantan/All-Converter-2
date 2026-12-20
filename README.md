# Toolbox

Kumpulan alat pribadi. Alat lokal memproses file di browser. Unduh Video mengirim tautan ke server untuk mengambil MP4.

- **Unduh Video** — video publik YouTube, Shorts, dan TikTok ke MP4 (maksimal 100 MiB)

- **To-do** — tersimpan di localStorage
- **Video ke Audio** — MP3/WAV lewat ffmpeg.wasm
- **JPG Siap Upload** — potong satu foto, tentukan batas ukuran (1 KB = 1.000 byte), lalu pratinjau dan unduh hasil
- **Teks** — format JSON, Base64, URL encode/decode
- **QR** — teks/tautan jadi PNG
- **Baca QR** — pilih gambar atau tempel screenshot untuk melihat isi QR
- **Fokus** — Pomodoro 25/5 menit, notifikasi + hitungan sesi harian
- **Keamanan** — generator sandi, hash SHA-1/256/384/512, decode JWT

Katalog **Semua alat** tampil pada kunjungan pertama. Ekspor dan impor cadangan dari menu **Data**. Lihat [design.md](design.md) untuk rancangan Pita Biru.

## Produktivitas

- `Ctrl/Cmd + K` — cari tool atau aksi, misalnya `foto 200 KB` atau `scan QR dari galeri`. Di HP, gunakan ikon cari.
- Tool terakhir, format/bitrate konverter, teks, dan QR diingat setelah reload.
- Pindah tool saat konversi berjalan tidak membatalkan proses (KeepAlive).
- Long-press ikon PWA di Android → shortcut To-do / Video / QR.
- Di desktop, kursor langsung siap di input To-do.

## PWA (Android)

Build produksi sudah menghasilkan manifest + service worker:

```bash
npm run build
npm run preview   # uji install di localhost
```

- Buka di Chrome Android → menu ⋮ → **Tambahkan ke layar utama** (butuh HTTPS; `localhost` juga dianggap aman).
- App shell dan semua tool di-precache, jadi tetap terbuka offline.
- Wasm ffmpeg 32 MB **tidak** di-precache. Setelah konversi pertama, file itu masuk cache `ffmpeg-wasm` sehingga konversi berikutnya jalan offline.
- Update otomatis: saat versi baru di-deploy, service worker menggantinya di kunjungan berikutnya.

## Menjalankan

```bash
npm install
npm run dev
```

## Menjalankan Unduh Video

Server membutuhkan Linux, Node.js 22.13+ (atau versi lebih baru yang didukung Vite), Python 3.10+, serta FFmpeg dan ffprobe di PATH. Dari root proyek:

```bash
python3 -m venv .venv
.venv/bin/pip install -U 'yt-dlp[default]'
npm run dev
```

Buka **Media → Unduh Video**, tempel tautan, pilih **Siapkan video**, lalu **Unduh MP4**. Vite menjalankan endpoint saat dev dan preview. yt-dlp mengambil media, FFmpeg menggabungkan audio dan video jika terpisah. Server menghapus file sementara setelah permintaan selesai.

Untuk hosting frontend statis seperti Vercel, jalankan `npm run video-api` pada server Linux dengan dependensi yang sama. Teruskan `/api/video` dari origin frontend ke server tersebut melalui reverse proxy atau rewrite. API memakai port `PORT` (default 3001). Proxy perlu mendukung respons 100 MiB dan waktu proses hingga tiga menit. Frontend statis saja memerlukan layanan ini agar unduhan berfungsi.

## Struktur

```
src/App.vue                 shell + hash router
src/tools/registry.js       daftar tool + loader lazy
src/tools/<id>/             satu folder per tool
src/lib/storage.js          useLocalStorage + ekspor/impor
src/lib/ffmpeg.js           wrapper ffmpeg.wasm
```

## Catatan

- Tambah tool: buat folder di `src/tools/`, daftarkan di `registry.js`. Sidebar dan bottom bar ikut otomatis.
- Build menyertakan wasm ffmpeg 32 MB di `dist/assets`; wasm baru diunduh saat konversi pertama.
- Core ffmpeg di-bundle lokal (bukan CDN) karena worker Vite bertipe module.
