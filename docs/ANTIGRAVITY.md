# Serah terima Portfolio Anra ke Antigravity

Acuan pada 17 Desember 2026 · Bahasa kerja Indonesia · React 19, Vite 8, React Router 7, Tailwind CSS 4

**Lanjutkan desain yang sudah ada.** Pemilik sudah melalui beberapa putaran revisi. Pertahankan bagian yang tidak disebut dalam permintaan baru. Jika mendapat tugas integrasi atau perbaikan bug, bandingkan tampilan sebelum dan sesudah pada ukuran layar yang sama.

> **Penting saat pindah editor.** Buka folder kerja lengkap `PortfolioSwiss/PortfolioAnra` yang memuat `package.json`. Saat panduan ini dibuat, HEAD lokal adalah `c1729ca`. Banyak perubahan belum di-commit, termasuk file baru yang belum dilacak Git. Menyalin folder docs saja atau melakukan clone dari HEAD tersebut tidak cukup untuk mendapatkan versi ini. Periksa `git status --short` dan keberadaan [Island.jsx](../src/components/Island.jsx), [GalleryGrid.jsx](../src/components/GalleryGrid.jsx), [portfolio.css](../src/pages/portfolio.css) serta [gallery-sign.js](../api/gallery-sign.js). Jangan menimpa pekerjaan lokal. Bila file hilang, cari salinan workspace terbaru sebelum membangun ulang dari gambar.

## 1. Mulai di sini

1. Baca permintaan terbaru pemilik, [AGENTS.md](../AGENTS.md), lalu bagian terkait di bawah. [README.md](../README.md) mencakup instalasi, aktivasi admin dan konfigurasi layanan. Gunakan kode aktual untuk mengetahui perilaku yang berjalan. Panduan ini merekam keputusan sampai tanggal di atas.
2. Gunakan versi dependensi dari [package-lock.json](../package-lock.json). Pada instalasi baru jalankan `npm ci`. Jalankan `npm run dev` dari akar proyek dan buka URL dari terminal. Port 5189 dipakai saat pengujian sebelumnya dan bisa berubah.
3. Ambil tangkapan layar sebelum perubahan. Cocokkan tema, bahasa, ukuran layar, posisi scroll, data, serta status animasi dengan acuan. Ubah bagian yang diminta lalu ulangi pemeriksaan di bagian 7.
4. Untuk membandingkan tampilan tanpa bergantung pada database, jalankan perintah berikut di terminal PowerShell tersendiri. Tutup terminal itu setelah selesai. Pengaturan hanya berlaku untuk proses tersebut dan turunannya. Mode ini menonaktifkan login.

```powershell
$env:VITE_PORTFOLIO_OFFLINE = 'true'
npm run dev
```

## 2. Acuan visual yang bisa dibandingkan

Gambar dengan awalan anra- menunjukkan navbar, karakter serta musik terbaru. Gambar lain merekam tahap sebelumnya. Acuan warna terbaru memakai nama berkas berakhiran -senja.jpg. Lihat juga [sinar matahari](acuan/sinar-senja.jpg) dan [latar profil](acuan/profil-senja.jpg). Berkas sebelumnya tetap menjadi acuan tata letak dengan data lama. Tangkapan layar memakai Chromium, bahasa Indonesia, zoom 100% dan animasi normal. Desktop 1300 × 800, ponsel simulasi 375 × 750. Tunggu sekitar 2,5 detik setelah kunjungan pertama dan 1,4 detik setelah pindah bagian. Posisi burung, karakter, animasi dan isi database bisa berubah. Bandingkan ukuran serta posisi elemen utama. Simpan hasil uji baru terpisah agar acuan lama tetap tersedia.

![Beranda desktop pada siang hari](acuan/anra-hero.jpg)

| Tampilan | Acuan lengkap | Hal yang diperiksa |
| --- | --- | --- |
| Hero | [Siang](acuan/anra-hero.jpg) · [Malam](acuan/malam-senja.jpg) · [Ponsel](acuan/anra-mobile.jpg) | Nama, ruang kosong, batas lanskap, tombol tema dan bahasa |
| Karakter | [Saat diangkat](acuan/anra-drag.jpg) | Tangan, kaki, wajah panik dan syal mengikuti gerak |
| Proyek | [Pilihan](acuan/proyek.jpg) · [Detail](acuan/detail.jpg) | Kolom berselang, ukuran sampul, judul dan peran |
| Profil dan rekam jejak | [Tentang saya](acuan/profil.jpg) · [Pengalaman](acuan/pengalaman.jpg) | Potret, lebar teks dan baris yang dapat dibuka |
| Akhir beranda | [Kilasan galeri](acuan/kilasan.jpg) · [Kontak](acuan/kontak.jpg) | Mosaik, tautan dan tombol kembali ke atas |
| Galeri | [Desktop](acuan/galeri.jpg) · [Ponsel](acuan/galeri-mobile.jpg) | Perbandingan lebar dan tinggi tiap foto |
| Foto terbuka | [Desktop](acuan/cerita.jpg) · [Ponsel](acuan/cerita-mobile.jpg) | Foto utuh, cerita terbaca, kontrol tetap terjangkau |

## 3. Keputusan desain dan riwayat revisi

- **Identitas.** Profil awal menyebut I Nyoman Anrasansya Dharma Putra, siswa RPL SMK Negeri 1 Denpasar. Nama yang diminta untuk hero adalah **Komang Anrasansya**. Brand di navbar adalah **Anra** tanpa ikon. Monogram [mark.svg](../public/mark.svg) digunakan pada tab browser. [Alternatif monogram](logos/index.html) hanya untuk perbandingan sampai ada pilihan baru. Pertahankan ketiganya sesuai konteks. Konfirmasi ke pemilik sebelum mengubah identitas, tahun sekolah, prestasi, pengalaman atau kontak.
- **Gaya Swiss.** Tipografi sans-serif, grid presisi, warna solid, ruang kosong luas. Teks pembuka pendek dan langsung. Hindari judul kecil dekoratif di atas heading, deretan badge, kartu seragam, garis bawah navbar dan strip tambahan di bawah hero. Logo dan ikon baru berupa bentuk tanpa tulisan. Pertahankan isi karya asli dalam foto dan poster.
- **Revisi palet terbaru.** Monogram tetap monokrom. Oranye kembali sebagai aksen pada matahari, pantulan, syal, percikan erupsi dan interaksi. Pertahankan biru lembut pada gunung dan air, navy pada teks siang dan latar malam, serta bulan biru pucat. Gunakan oranye lebih gelap untuk teks interaktif di latar terang.
- **Nama hero.** Kedua kata sama persis dalam keluarga font, bobot, warna dan gaya tegak. Eksperimen dengan aksen biru, huruf miring dan bobot berbeda sudah ditolak. Dua elemen span tetap diperlukan untuk gerakan saat scroll. Warna biru tetap dipakai pada pemandangan dan interaksi.
- **Karakter.** Interaksi ringan menyatu dengan pemandangan Bali. Tidak ada layar permainan terpisah. GSAP dan 3D pernah dibahas sebagai opsi. Implementasi yang dipilih memakai Canvas 2D, Motion, CSS dan Web Animations API. Tidak ada ketergantungan Lenis.
- **Isi.** Fokus pada karya, tanggung jawab dan pengalaman organisasi. Tech stack tampil di detail proyek dan dalam bagian yang dapat dibuka jika data skill tersedia. Potret transparan memiliki tiga latar berupa tipografi Anra, bunga bergaya potongan kertas dan pemandangan senja. [PortraitLens](../src/components/PortraitLens.jsx) memotong lapisan warna dengan tepi bergelombang. Pertahankan posisi kedua lapisan foto agar wajah tetap sejajar. Pengurangan gerak meniadakan interpolasi. Klik satu foto untuk mengganti gaya atau beberapa foto untuk berganti potret. portrait.webp menjadi cadangan lokal. Tombol lingkaran di atas foto sudah dihapus.

### Nilai visual utama

Sumber gaya publik ada di [portfolio.css](../src/pages/portfolio.css). Perhatikan aturan yang muncul kembali di bagian bawah file, terutama media query dan animasi. Cek juga [index.css](../src/index.css) sebelum mengganti gaya global karena admin berbagi aplikasi yang sama.

| Elemen | Nilai saat serah terima |
| --- | --- |
| Latar, teks, aksen siang | `#fbf9f5` · `#0b1738` · `#ba3b10` |
| Latar, teks, aksen malam | `#090f21` · `#f1f6ff` · `#ff9865` |
| Tata letak | `.wrap` 92%, maksimum 1580 px. Hero minimum 100svh dengan fallback 100vh |
| Heading dan isi | DM Sans Variable 500 untuk heading umum. Inter Variable 450 untuk isi. Berkas font lokal dari Fontsource |
| Nama desktop | DM Sans 530, `min(10.45vw, 19svh, 196px)`, line-height 1.09, spacing -0.079em |
| Nama ponsel | Pada ≤700 px, `min(18.2vw, 13.5svh)`, line-height 0.96. Ada aturan khusus untuk tablet tegak dan layar pendek mendatar |
| Responsif | Menu ringkas ≤950 px, dialog bertumpuk ≤760 px, proyek dan bio satu kolom serta mosaik dua kolom ≤700 px |

## 4. Peta kode dan perilaku per bagian

### Beranda dan navigasi

- [Home.jsx](../src/pages/Home.jsx) menyusun navbar, hero, proyek, bio, pengalaman, pencapaian, empat foto pertama sesuai urutan, musik favorit, lalu kontak. Anchor yang dipakai adalah `#proyek`, `#tentang`, `#pengalaman`, `#galeri` dan `#kontak`. Menu Galeri membuka `/gallery`. Nama, email, tautan sosial dan CV masih berasal dari kode.
- [App.jsx](../src/App.jsx) mengatur rute dan posisi scroll. Brand dan panah footer memakai `Link viewTransition replace to="/"`. Efek scroll mengamati kunci lokasi agar klik berulang ke tujuan yang sama tetap terproses. Pertahankan perpindahan instan di balik transisi. Tautan langsung ke `#atas` pernah menyebabkan scroll otomatis yang tidak konsisten. Uji setelah membuka Kontak dan setelah scroll manual.
- [index.html](../index.html) dan [main.jsx](../src/main.jsx) mengelola pembuka saat pertama mengunjungi `/` tanpa hash dalam satu sesi tab. Kunci sesi `anra-visited`. [preferences.js](../src/lib/preferences.js) menyimpan `theme` dan `language` di localStorage. Uji ID/EN serta terang/gelap dari [Switches.jsx](../src/components/Switches.jsx).
- [useChoreography.js](../src/hooks/useChoreography.js) menggerakkan nama ke dua arah, memudarkan judul, menggeser intro dan menaikkan lembar konten dengan sudut melengkung. Proyek dan galeri punya offset scroll. [useScrollReveal.js](../src/hooks/useScrollReveal.js) juga mengamati elemen yang baru muncul setelah data masuk. Pertahankan dukungan reduced motion.

### Musik favorit

[TrackPlayer.jsx](../src/components/TrackPlayer.jsx) adalah pemutar utama ketika music_tracks berisi lagu. [MusicManager.jsx](../src/pages/admin/MusicManager.jsx) mengelola audio, sampul, urutan dan impor lirik di /admin/music. [Pembaca FLAC](../src/lib/flac.js) memisahkan sampul dan tag dari audio tanpa transkode. Jangan menolak semua respons Cloudinary yang memuat video.codec karena sampul bisa menjadi trek visual. Pemutaran dan sorotan LRC mengikuti audio.currentTime. LyricRoll dipakai bersama oleh pemutar unggahan, pratinjau admin dan Spotify. Pertahankan baris aktif di tengah, blur bertingkat, jeda 3,2 detik saat menggulir manual dan tombol daftar lagu saat lirik tampil. [Pratinjau dengan data uji](acuan/music-upload-test.jpg). [Music.jsx](../src/components/Music.jsx) menampilkan Spotify sebagai cadangan saat daftar unggahan kosong. Layar kecil menumpuk keduanya. Lihat [panduan musik](../README.md#musik-dan-lirik) untuk pengaturan. Favicon monokrom memadukan a, n, r dengan a terakhir yang diberi sedikit jarak agar r terbaca. Versi sebelumnya disimpan di [anr.svg](logos/anr.svg). Sebelum lagu dipilih, arahkan kursor atau fokus ke judul untuk mengganti sampul tanpa memutar audio. Pemisah antarseksi menggunakan ruang kosong. Screenshot versi sebelumnya mungkin masih menampilkan garis dan ikon lama.

### Pemandangan hero

Mode terang mengikuti WITA (UTC+8) dari pukul 16.30 sampai 19.00. Fungsi duskLevel di pixelLandscape.js menentukan intensitas senja dan posisi matahari. Bandingkan [desktop](acuan/sunset.jpg) dan [ponsel](acuan/sunset-mobile.jpg) pada pukul 18.00 WITA. Area klik dan animasi sinar harus mengikuti pusat matahari. Tema gelap tetap menampilkan bulan.


[Island.jsx](../src/components/Island.jsx) menangani input, posisi, dialog dan siklus animasi. [pixelLandscape.js](../src/components/pixelLandscape.js) menggambar lanskap dan sprite. [islandEffects.js](../src/components/islandEffects.js) menggambar efek di canvas terpisah. Saat menggeser objek, cocokkan area tombol transparan di CSS dengan koordinat canvas pada layar lebar dan sempit.

| Aksi | Hasil yang dijaga |
| --- | --- |
| Klik karakter, seret, putar dengan gerakan melingkar atau roda mouse saat ditahan | Sapaan berganti ekspresi panik atau pusing. Tahan lebih dari 3 detik, dialog tetap sesuai kondisi terbang. Lepas, karakter jatuh dan bereaksi saat pertama menyentuh tanah |
| Panah kiri, kanan, atas saat karakter mendapat fokus | Berpindah atau melompat |
| Gunung | Isyarat di puncak, asap dan partikel bertahap, karakter ketakutan |
| Matahari atau bulan | Lingkar cahaya dan sinar pada siang hari, bintang jatuh pada malam hari |
| Burung atau air | Kawanan menyebar, atau riak dan ikan dengan efek cahaya malam |

### Konten dan galeri

- [Cover.jsx](../src/components/Cover.jsx) mengelola pratinjau dan ilustrasi pengganti. [ProjectDetail.jsx](../src/pages/ProjectDetail.jsx) menangani `/project/:id`, ringkasan, peran, stack, demo, repositori, cerita dan media. ID lokal seperti `cuancerdas` berbeda dari UUID database. Uji juga membuka URL detail langsung.
- [Portrait.jsx](../src/components/Portrait.jsx) menampilkan sorotan mengikuti kursor. Klik satu foto untuk beralih antara tipografi, bunga dan senja. Beberapa foto berganti setiap 5,5 detik saat terlihat dan tidak dijeda. Klik atau tombol panah untuk berpindah. Foto cadangan ada di `src/assets/images/portrait.webp`. Potret transparan 4:5 dianjurkan untuk menjaga tulisan latar.
- [Disclosure.jsx](../src/components/Disclosure.jsx) menganimasikan tinggi aktual elemen details saat buka dan tutup, 430 dan 330 ms. Uji klik cepat, teks panjang serta reduced motion.
- [Gallery.jsx](../src/pages/Gallery.jsx) dan beranda berbagi [GalleryGrid.jsx](../src/components/GalleryGrid.jsx). Pola diatur per empat gambar dan dicerminkan bergantian. Pertahankan urutan admin saat render. Mosaik desktop memakai 12 kolom. Klik membuka dialog berisi gambar utuh dan cerita. Panah kiri/kanan berpindah, Esc menutup. Cek sisa grup 1, 2 dan 3 gambar serta cerita panjang di ponsel.

## 5. Data, admin dan media

[portfolio.js](../src/lib/portfolio.js) memulai tiap koleksi dengan [portfolioDefaults.js](../src/lib/portfolioDefaults.js), lalu meminta data Supabase jika terkonfigurasi. Urutan naik berdasarkan `sort_order` lalu `created_at`. Jika permintaan gagal atau melewati batas 6 detik, data bawaan bisa tetap terlihat. Respons sukses berisi daftar kosong membuat koleksi kosong. **Tampilan berisi data saja belum membuktikan koneksi berhasil.** Cek respons Network untuk tabel yang dituju.

Data awal meliputi CuanCerdas, TaruPramana, SkensaMotoHub, Kas-App dan Api Banaspati. Pengalaman awal mencakup Paskibra Kansa SKENSA, Coding Camp Indonesia dan mentoring. Data ini dapat berubah dari admin. Empat cerita gambar awal ditulis sebagai draf berdasarkan konteks proyek. Minta pemilik memeriksa isi sebelum menganggapnya sebagai pernyataan pribadi final.

| Rute admin | Komponen di [src/pages/admin](../src/pages/admin) | Tabel dan kegunaan |
| --- | --- | --- |
| `/admin` | Dashboard | Ringkasan proyek dan pengalaman |
| `/admin/profile` | TextManager | Profil Indonesia di `profile` dan terjemahan pada kolom JSON `en` di koleksi terkait. Teks Inggris kosong memakai teks Indonesia |
| `/admin/projects` | ProjectsManager | `projects`, termasuk media detail `gallery_images` |
| `/admin/experience` | ExperiencesManager | `experiences`, organisasi serta periode |
| `/admin/achievements` | CollectionManager | `achievements`, penyelenggara, periode dan deskripsi |
| `/admin/skills` | SkillsManager | `skills` untuk daftar teknologi |
| `/admin/profile-images` | ProfileImagesManager | `profile_images` untuk potret di bio |
| `/admin/gallery` | CollectionManager | `gallery` untuk judul, cerita, foto dan urutan publik |

**Akses.** Login di `/admin/login`. Periksa [useAuth.jsx](../src/hooks/useAuth.jsx), [ProtectedRoute.jsx](../src/components/layout/ProtectedRoute.jsx) dan kebijakan RLS di [supabase-setup.sql](../supabase-setup.sql). Akses tulis memerlukan `app_metadata.portfolio_admin === true`. Pemilik memilih membuat akun sendiri. Langkah pemberian hak ke UID yang benar ada di README. Jangan berasumsi akun sudah dibuat. Hindari menjalankan ulang skrip instalasi untuk debugging karena koleksi yang sengaja dikosongkan dapat terisi lagi.

Foto profil, proyek dan galeri baru memakai [Cloudinary](../src/lib/cloudinary.js). Lihat [optimasi gambar](../README.md#gambar). Simpan URL asli untuk operasi admin. Gunakan responsivePhoto di halaman publik.

## 6. Konfigurasi dan pekerjaan yang masih terbuka

Gunakan [.env.example](../.env.example) sebagai daftar nama. Pertahankan nilai lokal yang sudah ada di `.env.local`. Komputer awal memiliki konfigurasi lama di `.env` yang pernah menunjuk ke proyek Supabase mati. Periksa nilai efektif tanpa mencetak rahasia. Sesudah perubahan env, restart Vite dan perbarui konfigurasi hosting secara terpisah.

| Variabel | Fungsi |
| --- | --- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Project URL dan publishable key untuk proyek yang sama. Jangan gunakan service role |
| `VITE_PORTFOLIO_OFFLINE` | `false` untuk layanan aktif, `true` untuk data bawaan |
| `VITE_SITE_URL` | Domain sitemap, periksa sebelum rilis |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Konfigurasi server. Jangan beri awalan VITE pada ketiganya atau menyalin secret ke chat, dokumen, screenshot maupun Git |

### Status saat serah terima

- **Sudah diperiksa sebelumnya.** Build sempat membaca lima proyek dari Supabase. Kolom deskripsi dan ID Cloudinary sudah ditambahkan di tabel galeri proyek aktif saat itu. Empat entri awal memiliki cerita. Ini hasil pemeriksaan sebelumnya, bukan jaminan kondisi layanan saat dokumen dibuka kembali.
- **Sudah diuji lokal.** Lint dan build lulus pada iterasi aplikasi terakhir. Chromium menguji navigasi berulang, karakter dan objek siang/malam, dialog, serta simulasi 11 foto pada lebar 390, 800 dan 1300 px. Alur unggah dan edit cerita menggunakan layanan simulasi. Pengujian layar kecil dilakukan melalui emulasi.
- **Belum terkonfirmasi.** Kredensial Cloudinary aktual, hak upload key yang dipilih, akun admin pemilik, unggahan end-to-end, perangkat fisik dan deployment produksi. Jangan menyimpulkan layanan sudah terhubung hanya karena env terisi atau simulasi lulus.

### Urutan melanjutkan integrasi jika diminta

1. Periksa [README.md](../README.md) dan konfigurasi aktif. Uji baca tabel `projects` dan `gallery` lewat aplikasi dengan offline dimatikan. Pastikan respons memuat data yang dimaksud.
2. Uji login dengan akun pemilik yang telah mendapat hak admin. Pemilik sebelumnya menanyakan key `portfolio-gallery` dengan role **Media Library User**. Periksa izin unggah yang tersedia untuk tujuan sebenarnya. Kode saat ini memberi awalan `portfolio/gallery/` pada **public ID** dan tidak mengirim `asset_folder`. Jangan menganggap awalan itu pasti menjadi folder Media Library. Jika akses dibatasi per folder, cocokkan parameter folder dan izin key sebelum memperluas hak.
3. Gunakan foto yang disetujui untuk publikasi. Di Network, cek POST `/api/gallery-sign`, upload Cloudinary lalu penyimpanan baris Supabase secara terpisah. Verifikasi gambar dan cerita setelah reload di `/gallery`. Edit cerita saja dan cek tidak ada unggahan baru. Empat urutan pertama tampil di beranda.
4. [vite.config.js](../vite.config.js) menyediakan endpoint saat dev dan preview. [vercel.json](../vercel.json) memisahkan API dari rewrite SPA. Hosting statis yang hanya menyajikan dist memerlukan server untuk endpoint tersebut. Jangan menyimpan secret di frontend untuk mengatasi kendala hosting.

## 7. Pemeriksaan sebelum menyerahkan perubahan

- [ ] Jalankan `git status --short` sebelum dan sesudah. Pertahankan file milik pemilik dan pastikan file baru yang diperlukan ikut diserahkan.
- [ ] Jalankan `npm run lint`, `npm run build` dan `git diff --check`. Build menjalankan [generate-sitemap.js](../scripts/generate-sitemap.js) sebelum Vite. Periksa apakah sumber sitemap memakai data aktif atau fallback. Gunakan `npm run preview` untuk menguji hasil build.
- [ ] Bandingkan halaman yang terdampak dengan acuan desktop dan ponsel. Tambahkan tablet, layar pendek mendatar, mode malam dan EN. Periksa teks panjang, menu, fokus keyboard dan overflow horizontal.
- [ ] Ulangi tiga kali dari footer ke hero, termasuk setelah klik Kontak. Uji rute detail langsung, kembali ke proyek dan buka galeri. Cek reduced motion serta pembuka sekali per sesi.
- [ ] Bila hero berubah, uji drag lama, putar, lepas, kontrol keyboard, dan tiap objek siang/malam. Bila konten berubah, cek potret tunggal/jamak, dropdown cepat, galeri kosong dan cerita panjang.
- [ ] Laporkan perubahan, pengujian yang benar-benar dijalankan, asumsi dan hal yang masih belum diuji. Bedakan data lokal, layanan simulasi dan layanan aktif. Jangan menerbitkan perubahan hanya karena pengujian lokal lulus.

## 8. Pesan awal yang bisa ditempel ke Antigravity

> Baca AGENTS.md dan docs/ANTIGRAVITY.md di workspace ini. Periksa status Git serta file baru yang belum di-commit. Gunakan kode yang sudah berjalan dan screenshot di docs/acuan sebagai patokan. Pertahankan desain, tipografi, interaksi, bahasa dan responsivitas di luar bagian yang saya minta. Sebelum mengubah bagian terkait, cek cara kerjanya dan bandingkan tampilan sebelum dan sesudah. Jika data belum tersedia, jelaskan yang belum bisa diverifikasi tanpa mengarang konten. Berikut tugas saya selanjutnya …

