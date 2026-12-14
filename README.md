# Toolbox

Kumpulan alat pribadi yang berjalan sepenuhnya di browser. Tanpa backend, tanpa unggah file.

- **To-do** — tersimpan di localStorage
- **Video ke Audio** — MP3/WAV lewat ffmpeg.wasm
- **Teks** — format JSON, Base64, URL encode/decode
- **QR** — teks/tautan jadi PNG

Sidebar di desktop, bottom bar di HP. Ekspor/impor semua data lewat menu **Data**.

## PWA (Android)

Build produksi sudah menghasilkan manifest + service worker:

```bash
npm run build
npm run preview   # uji install di localhost
```

- Buka di Chrome Android → menu ⋮ → **Tambahkan ke layar utama** (butuh HTTPS; `localhost` juga dianggap aman).
- App shell dan semua tool di-precache (17 entri, ~278 KB), jadi tetap terbuka offline.
- Wasm ffmpeg 32 MB **tidak** di-precache. Setelah konversi pertama, file itu masuk cache `ffmpeg-wasm` sehingga konversi berikutnya jalan offline.
- Update otomatis: saat versi baru di-deploy, service worker menggantinya di kunjungan berikutnya.

## Menjalankan

```bash
npm install
npm run dev
```

## Struktur

```
src/App.vue                 shell + hash router (#/todo, #/video, #/teks, #/qr)
src/tools/registry.js       daftar tool + loader lazy
src/tools/<id>/             satu folder per tool
src/lib/storage.js          useLocalStorage + ekspor/impor
src/lib/ffmpeg.js           wrapper ffmpeg.wasm
```

## Catatan

- Tambah tool: buat folder di `src/tools/`, daftarkan di `registry.js`. Sidebar dan bottom bar ikut otomatis.
- Build menyertakan wasm ffmpeg 32 MB di `dist/assets`; wasm baru diunduh saat konversi pertama.
- Core ffmpeg di-bundle lokal (bukan CDN) karena worker Vite bertipe module.
