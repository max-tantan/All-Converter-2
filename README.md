# Convert All

Konverter video ke audio yang berjalan sepenuhnya di browser. File tidak pernah diunggah; konversi memakai ffmpeg.wasm.

## Menjalankan

```bash
npm install
npm run dev
```

## Fitur saat ini

- Seret atau pilih video (MP4, MOV, MKV, WebM, dan format umum lain)
- Output MP3 (128/192/320 kbps) atau WAV
- Progress konversi, pemutar hasil, dan tombol unduh
- Batas file 2 GB

## Stack

Vue 3, Vite 8, Tailwind CSS 4, ffmpeg.wasm (core single-thread, dimuat dari CDN).

`src/lib/ffmpeg.js` — wrapper pemuatan core dan konversi. `src/lib/format.js` — helper ukuran file.
