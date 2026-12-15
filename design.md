# Toolbox · Pita Biru

**Rancangan UI/UX untuk All-Converter** · Usulan untuk delapan alat di aplikasi Vue 3, Tailwind CSS 4, dan PWA.

Bayangkan membuka katalog alat di atas kertas gading. Di kiri, selembar pita kobalt selebar telapak tangan terlipat menjadi bingkai foto. Di kanan, delapan pekerjaan bisa dipilih langsung. Saat fokus berpindah ke **Video ke Audio**, lipatan itu mengurai menjadi gelombang suara. Saat pengguna memilih **JPG Siap Upload**, sudut bingkai berpindah ke area potong. Begitu foto masuk, foto pengguna mengambil seluruh ruang gambar.

Nama di layar tetap **Toolbox**. *Pita Biru* adalah arahan visual untuk tim desain. Momen paling ekspresif ada ketika memilih alat. Saat bekerja, perhatian beralih ke berkas, angka, dan tindakan berikutnya.

## Apa yang perlu diperbaiki

| Temuan pada aplikasi sekarang | Dampak | Keputusan desain |
| --- | --- | --- |
| Kunjungan pertama membuka To-do. Di HP, delapan tab masing-masing minimal 48 px memerlukan 384 px. | Di layar 320 px, sebagian alat berada di luar layar. | Buka indeks alat pada kunjungan pertama. Berikan satu jalur langsung ke semua alat dari setiap halaman. |
| Delapan judul memakai 22 px. Enam layar memakai ikon biru dalam kotak, dua alat terbaru langsung memakai judul. | Halaman sulit dibedakan saat dilihat sekilas. | Beri setiap alat bentuk khas, judul yang lebih menonjol, dan posisi aksi yang konsisten. |
| Lebar maksimum alat 440–720 px. Pada JPG, dua pratinjau baru muncul di bawah tombol setelah konversi. | Ruang desktop banyak tersisa, sementara membandingkan hasil di HP perlu menggulir. | Gunakan satu bidang pratinjau yang stabil dengan pengaturan di sampingnya pada layar lebar. |
| Teks sekunder `#8E8E93` di putih menghasilkan 3,20:1. Putih pada biru `#007AFF` menghasilkan 4,02:1. | Keduanya di bawah sasaran 4,5:1 untuk teks biasa. | Gunakan tinta sekunder lebih pekat dan kobalt sebagai latar aksi. |
| Pencarian sudah memahami kata seperti “kompres”. Hasilnya masih memakai keterangan “Buka tool”. | Pengguna perlu menebak perbedaan QR dan Baca QR. | Tampilkan verba dan hasil pekerjaan dalam setiap baris. Gunakan sumber data yang sama untuk indeks dan pencarian. |

## Layar pertama

### Desktop · 1440 × 900

~~~text
   ◩ Toolbox                                                                  Data
   ────────────────────────────────────────────────────────────────────────────────

   Semua alat                        [ Cari pekerjaan, misalnya “foto 200 KB” ⌘ K ]

              ╱████████╱             Media
          ╱████╱   ╱██╱              JPG Siap Upload       Potong dan kompres    →
         ╱███╱    ╱██╱               Video ke Audio        Ambil MP3 atau WAV    →
        ╱██╱     ╱███╱
       ╱██╱   ╱████╱                 Teks dan kode
      ╱████████╱                     Teks                  JSON, Base64, URL     →
                                     Buat QR               Teks menjadi PNG      →
                                     Baca QR               Pindai gambar         →
                                     Keamanan              Sandi, hash, JWT      →

                                     Produktivitas
   JPG Siap Upload                   To-do                 Kelola tugas          →
   Foto diproses di perangkatmu.     Fokus                 Timer 25 dan 5 menit  →
~~~

- Lebar isi maksimum 1.248 px, rata tengah. Baris atas 72 px. Gunakan grid 12 kolom, 5 untuk poster dan 7 untuk indeks, sela 24 px. Judul sejajar dengan pencarian. Tampilkan pintasan sesuai perangkat di dalam kolom pencarian.
- Poster berisi satu ilustrasi berukuran sekitar 360 × 360 px. Di bawahnya tampilkan nama alat dan satu keterangan spesifik. Fokus awal visual menampilkan JPG. Fokus keyboard tetap mengikuti urutan halaman.
- Baris setinggi minimal 56 px dipisahkan garis tipis. Saat disorot, nama menjadi kobalt, latar mendapat sapuan biru muda dan panah bergerak 3 px. Seluruh baris adalah tautan internal.
- Pencarian langsung menyaring baris. Saat ada kueri, gabungkan hasil dalam satu daftar berdasarkan relevansi dan sesuaikan poster dengan hasil teratas. Jika hasil kosong, sembunyikan keterangan poster. **Enter** membuka hasil teratas. Sediakan **Hapus pencarian** dan pesan “Belum ketemu. Coba ‘foto’, ‘suara’, atau ‘QR’.”

### HP · 360 × 800

~~~text
  ◩ Toolbox                     Data
  ──────────────────────────────────
  Semua alat                ╱███╱
                          ╱███╱
  [ Cari alat atau pekerjaan       ]

  Media
  JPG Siap Upload                  →
  Potong dan kompres foto
  ──────────────────────────────────
  Video ke Audio                   →
  Ambil MP3 atau WAV

  Teks dan kode
  Teks                             →
  JSON, Base64, URL
  Buat QR                          →
  Teks menjadi PNG
  Baca QR                          →
  Pindai gambar
               ⋮
~~~

Di HP, letakkan ilustrasi 72 px di samping judul. Setiap baris membuka alat dalam satu ketukan. Keterangan pindah ke bawah nama. Pada lebar sempit atau pembesaran teks, kecilkan ilustrasi lebih dulu. Pengguna bisa menggulir daftar secara vertikal. Target pada 360 × 800 adalah pencarian dan minimal empat alat terlihat utuh sebelum menggulir.

## Cara berpindah

- **Masuk** · Rute eksplisit seperti `#/baca-qr` selalu menang. Tanpa hash, buka alat terakhir yang valid. Jika belum ada, buka indeks baru `#/alat`. Tautan **Semua alat** menuju indeks dan logo punya tujuan yang sama. Simpan hanya ID alat yang valid sebagai alat terakhir.
- **Bekerja** · Pada desktop, gunakan baris atas berisi logo, **Semua alat**, **Cari alat** dengan pintasan, dan **Data**. Pada HP gunakan **← Semua alat**, tombol cari berlabel aksesibel, dan **Data**. Hilangkan sidebar dan deretan tab bawah. Gunakan ruang bawah HP untuk aksi yang sedang relevan.
- **Berpindah cepat** · Dari halaman alat, tombol cari atau `Ctrl/Cmd + K` membuka dialog daftar yang sama. Di indeks, pintasan memfokuskan pencarian yang sudah ada. Hasil dialog juga memuat **Ekspor data**. Tampilkan **Buat QR** untuk ID `qr` dan **Baca QR** untuk ID `baca-qr`. Kueri “scan QR dari galeri” harus mengutamakan pembaca.
- **Kembali** · Tombol Back mengikuti riwayat hash. Pulihkan posisi gulir, kueri, dan fokus baris saat kembali ke indeks dalam sesi yang sama. Tutup dialog dengan Esc atau tombol tutup. Saat dibatalkan, kembalikan fokus ke pemicu. Saat memilih alat, fokuskan judul tujuan atau input To-do di desktop.
- **Data** · Tempatkan ekspor dan impor di satu panel. Jelaskan bahwa cadangan mencakup tugas, preferensi, masukan Teks, dan isi pembuat QR yang tersimpan. Sebelum impor tampilkan nama berkas serta pilihan **Batal** dan **Timpa data**. Fokus awal pada **Batal**. Beri tahu bahwa aplikasi akan dimuat ulang dan proses aktif bisa terhenti.

## Ciri visual yang mengikat delapan alat

Gambar utama dibuat dari **16 jalur tinta sejajar** yang melipat seperti kertas. Gunakan bidang depan kobalt dan sisi balik biru tua. Sisakan celah selebar satu jalur setiap kali pita berbalik arah agar lipatan terbaca melalui ruang kosong. Ujung pita terpotong miring 30°. Bentuk logo mengambil satu lipatan yang tetap terbaca pada 20 px.

| Alat | Bentuk pada poster | Ketika alat dibuka |
| --- | --- | --- |
| JPG Siap Upload | Pita membingkai ruang kosong berasio 3:4 | Empat siku menandai batas crop. Pengguna melihat hasil pada ukuran tampilan yang sama. |
| Video ke Audio | Jalur melebar dan menyempit menjadi gelombang | Garis waktu konversi memakai progres aktual. Setelah selesai, tampilkan pemutar, nama berkas, dan unduhan. |
| Teks | Dua lipatan membentuk kurung kurawal | Masukan dan hasil sejajar di desktop. JSON, Base64, dan URL memakai pemilih mode bersama. |
| Buat QR | Pita melipat menjadi tiga sudut persegi | Letakkan PNG pada putih polos dan pertahankan ruang putih di sekeliling kode. |
| Baca QR | Pita membuka celah di tengah bingkai | Tampilkan gambar, isi terbaca, **Salin isi**, lalu **Buka tautan** untuk HTTP(S) atas tindakan pengguna. |
| Keamanan | Jalur berputar seperti roda kombinasi | Beri ruang pada hasil monospace. Pisahkan mode sandi, hash, dan JWT. Pertahankan keterangan tentang verifikasi JWT. |
| To-do | Jalur mendatar bertemu menjadi tanda centang | Baris tugas memakai satu garis pemisah. Centang, edit, hapus, dan filter tersedia lewat sentuhan maupun keyboard. |
| Fokus | Pita melingkar dengan satu celah | Tampilkan sisa waktu besar di dalam lingkaran. Tandai tiap lima menit. Umumkan pergantian sesi sekali. |

**Teknik gambar.** Siapkan ilustrasi vektor lokal dengan bidang gambar 400 × 400. Gunakan varian sederhana untuk ikon navigasi berukuran 20–24 px. Mulai dengan transisi silang dua ilustrasi saat pilihan berubah. Untuk perpindahan dari indeks ke alat, gunakan transisi elemen bersama bila didukung. Pasangkan elemen yang benar-benar dipilih dengan bidang kerja tujuan. Sediakan tampilan statis jika animasi dimatikan atau perangkat memakai gerak terbatas.

## Contoh lengkap · JPG Siap Upload

~~~text
  ← Semua alat                                      Cari alat     Data
  ─────────────────────────────────────────────────────────────────────
  JPG Siap Upload

  ┌──────────────────────────────────────┐     pasfoto.jpg       Ganti
  │         ┌──              ──┐         │
  │                                      │     Rasio
  │             Foto pengguna            │     Asli   1:1  [3:4]  4:6
  │                                      │
  │         └──              ──┘         │     Posisi horizontal
  └──────────────────────────────────────┘     ─────────●──────────
          [ Potongan | Hasil ]                 Batas ukuran
                                              [ 200             KB ]
                                              ───────────────────────
                                              184,6 KB dari 200 KB
                                              900 × 1.200 px
                                              [     Unduh JPG      ]
~~~

Angka di sketsa adalah contoh. Pakai ukuran blob dan dimensi aktual saat aplikasi berjalan.

1. **Kosong.** Bidang kertas memuat ikon lipatan dan aksi **Pilih foto**. Di desktop, area ini juga menerima berkas yang diseret. Rasio dan batas awal 200 KB boleh diatur sebelum memilih foto.
2. **Foto siap.** Tampilkan pratinjau potongan, nama berkas, dan **Ganti**. Rasio awal **Asli**. Tampilkan penggeser posisi hanya pada sumbu yang bisa digeser. Aksi utama berubah menjadi **Buat JPG**.
3. **Memproses.** Pertahankan ukuran bidang dan posisi tombol. Kunci pengaturan selama proses, tampilkan “Membuat JPG…” dan umumkan status sekali. Gunakan indikator tanpa persentase saat progres belum tersedia.
4. **Selesai.** Beralih ke **Hasil**. Pemilih **Potongan / Hasil** berganti gambar dalam bidang yang sama. Tampilkan ukuran terhadap batas, dimensi, dan peringatan jika kualitas atau resolusi turun. **Unduh JPG** menjadi aksi utama. Beri akses ke gambar ukuran penuh untuk memeriksa detail.
5. **Revisi atau gagal.** Jika rasio, posisi, batas, atau berkas berubah, hapus hasil lama dan kembalikan **Buat JPG**. Tampilkan “Masukkan minimal 1 KB” dekat input yang perlu diperbaiki. Jika gambar rusak, sediakan **Pilih foto lain**.

Di HP urutkan pratinjau, pengaturan, lalu aksi. Batasi tinggi pratinjau awal sekitar 36dvh. Tempatkan aksi pada bilah bawah yang mengikuti guliran selama ruang cukup. Saat papan ketik terbuka atau layar pendek, biarkan tombol mengikuti alur dokumen. Pastikan status dan aksi tidak menutupi input.

## Sistem desain

### Warna

Gunakan token semantik di `@theme` dalam `src/style.css`. Rasio di bawah dihitung dari pasangan warna solid, dibulatkan ke dua desimal.

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `paper` | `#F7F5EC` | Kanvas halaman |
| `sheet` | `#FFFDF6` | Input, dialog, ruang pratinjau |
| `ink` | `#181B24` | Judul dan teks utama, 15,75:1 pada paper |
| `muted` | `#575C65` | Petunjuk dan metadata, 6,15:1 pada paper |
| `cobalt` | `#3047CC` | Aksi utama, fokus, dan ilustrasi. Teks sheet pada cobalt mencapai 7,12:1 |
| `cobalt-deep` | `#2236A7` | Lipatan belakang dan tombol saat ditekan |
| `wash` | `#E2E6FA` | Latar pilihan aktif. Teks cobalt mencapai 5,84:1 |
| `edge` | `#797B83` | Batas kontrol, 3,87:1 pada paper. Gunakan tinta 16% untuk garis pemisah dekoratif |
| `success` / `warning` / `error` | `#206448` / `#855013` / `#B02A24` | Status disertai ikon dan keterangan tertulis |

### Huruf dan tata letak

| Elemen | Spesifikasi |
| --- | --- |
| Judul indeks | Bricolage Grotesque 750, 40–76 px, tinggi baris 1,02, tracking −0,045 em |
| Judul alat | Bricolage Grotesque 700, 32–52 px, tinggi baris 1,08 |
| Nama alat | Bricolage Grotesque 650, 19–24 px, tinggi baris 1,2 |
| Isi dan kontrol | DM Sans 400/500/650, 16 px, tinggi baris 1,5. Petunjuk 14 px |
| Angka dan kode | Angka tabular untuk ukuran, progres, dan timer. `ui-monospace` 14–16 px untuk kode |
| Jarak | Skala 4, 8, 12, 16, 24, 32, 48, 64 px. Margin halaman 16 px di HP, 24 px di tablet, 48 px di desktop |
| Bidang | Sudut 8 px untuk kontrol, 16 px untuk pratinjau. Khusus dialog gunakan bayangan `0 16px 48px rgb(24 27 36 / 14%)` |

Gunakan satuan rem dan `clamp()` untuk skala huruf. Sajikan font variabel WOFF2 lokal, `font-display: swap`, cadangan `system-ui`. Tambahkan WOFF2 ke pola precache PWA. Tekstur bintik cetak hanya pada ilustrasi poster. Jaga gambar pengguna, teks, QR, dan hasil unduhan tetap bersih.

| Lebar tersedia | Susunan |
| --- | --- |
| Di bawah 640 px | Satu kolom, bidang kerja selebar ruang isi, teks panjang boleh membungkus |
| 640–959 px | Indeks satu kolom dengan ilustrasi kecil. Kelompok kontrol pendek dapat berdampingan. |
| Mulai 960 px | Indeks 5/7. Untuk media gunakan pratinjau fleksibel dan panel pengaturan 320–384 px. Editor teks 1:1. To-do dan Fokus maksimal 680 px. |

### Komponen dan interaksi

| Komponen | Perilaku yang disepakati |
| --- | --- |
| Baris alat | Ikon, nama, manfaat, panah. Gunakan tautan hash dan penanda fokus yang terlihat. |
| Tombol | Utama kobalt, sekunder bergaris, tersier teks. Tinggi minimal 44 px. Saat sibuk, ganti label dan cegah kirim ganda. Sertakan alasan jika tindakan belum tersedia. |
| Input | Label selalu terlihat. Hubungkan petunjuk dan error lewat `aria-describedby`. Pakai `aria-invalid` untuk nilai keliru. Satuan di luar nilai yang diedit. |
| Pemilih | Gunakan radio untuk pilihan tunggal seperti rasio dan format. Gunakan tab dengan panel terkait untuk mode kerja. Tunjukkan pilihan lewat bentuk dan ketebalan huruf. |
| Dialog pencarian | Fokus masuk ke input. Panah memilih, Enter membuka, Esc menutup. Batasi fokus di dialog. Pastikan pilihan terlihat saat daftar bergulir dan diumumkan ke pembaca layar. |
| Status | Gunakan `role="status"` untuk hasil dan salinan, `role="alert"` untuk kegagalan yang perlu segera ditangani. Sediakan opsi salin manual jika clipboard gagal. |

**Gerak.** Tekan 100 ms, sorot 150 ms, pergantian poster 220 ms, transisi ke alat 300 ms. Gunakan `cubic-bezier(.22,1,.36,1)` pada transformasi dan opasitas. Saat pengguna bergerak cepat antartautan, batalkan animasi sebelumnya. Jika `prefers-reduced-motion: reduce` aktif, terapkan perubahan seketika. Semua tindakan siap digunakan sejak awal transisi.

**Fokus.** Gunakan garis kobalt 3 px berjarak 3 px dari kontrol dengan celah warna paper. Sediakan tautan lewati navigasi, satu H1 per layar, dan urutan Tab sesuai urutan baca. Semua kontrol sentuh memiliki target minimal 44 × 44 px.

## Rencana implementasi

| Tahap | Pekerjaan | Syarat selesai |
| --- | --- | --- |
| 1 · Prototipe | Buat sketsa indeks, JPG kosong, JPG selesai, dan Baca QR pada 360 dan 1440 px. Uji dua ilustrasi awal, bingkai dan gelombang. | Dari indeks, pengguna bisa menemukan kompres foto dan pembaca QR dalam satu pilihan. Judul dan aksi tetap terbaca saat ilustrasi dimatikan. |
| 2 · Fondasi | Tambahkan token di `src/style.css`, font lokal, aset cetak, dan aturan cache di `vite.config.js`. Selaraskan warna tema di `index.html` dan manifest. | Font tersedia saat offline setelah cache terisi. Pertahankan token lama hingga semua pemakainya berpindah. |
| 3 · Navigasi | Tambahkan kelompok, keterangan, dan ilustrasi ke `src/tools/registry.js`. Bagikan logika pencarian dari `src/components/CommandPalette.vue`. Atur indeks, riwayat, fokus, dan panel Data di `src/App.vue`. | Semua hash lama, pintasan PWA, impor/ekspor, dan pilihan alat terakhir berfungsi. Tempatkan indeks dan alat di dalam batas `KeepAlive` yang tetap terpasang. |
| 4 · Alur media | Terapkan desain pada `JpgTool.vue`, kedua alat QR, dan `VideoTool.vue`. Gunakan kembali alur pemrosesan serta komponen pemilih berkas dan hasil yang ada. | JPEG memenuhi batas byte, QR buatan aplikasi terbaca, dan audio selesai diproses saat pengguna membuka alat lain. |
| 5 · Alat lain | Terapkan tipografi, kontrol, dan ilustrasi ke Teks, Keamanan, To-do, dan Fokus. Hapus token lama setelah pemeriksaan seluruh pemakai. | Data lama terbaca, fungsi tiap mode tetap tersedia, dan timer berjalan saat berpindah alat. |
| 6 · Penyempurnaan | Tambahkan transisi, cek keyboard dan pembaca layar, ukur perubahan ukuran build, lalu uji produksi. | Semua pemeriksaan di bawah lulus pada build produksi. |

### Pemeriksaan sebelum rilis

- [ ] Uji 320, 360, 390, 768, 1024, dan 1440 px, orientasi mendatar, serta zoom 200%. Periksa nama berkas panjang, URL panjang, dan papan ketik HP. Gulir horizontal hanya di area kode bila perlu.
- [ ] Uji kunjungan baru, kunjungan kembali, tautan langsung, Back/Forward, dan pencarian tanpa hasil. Coba “200kb”, “scan QR dari galeri”, “ambil suara”, dan “rapikan JSON”.
- [ ] Jalankan seluruh alur dengan keyboard dan gerak terbatas. Periksa urutan fokus, pembatalan dialog, kontras saat hover, dan pengumuman status.
- [ ] Uji foto rusak, perubahan rasio setelah konversi, QR buram, teks QR biasa, clipboard ditolak, serta video dengan pilihan MP3 dan WAV.
- [ ] Uji cadangan versi lama dan pembatalan impor. Verifikasi kembali data tersimpan sesudah muat ulang. Jaga pemrosesan berkas di perangkat.
- [ ] Jalankan `npm run build` dan `npm run preview`. Uji ulang offline setelah cache aplikasi terisi. Uji FFmpeg sebelum dan sesudah unduhan pertamanya secara terpisah.
