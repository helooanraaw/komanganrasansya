# Portofolio Anra

Gunakan `npm ci` lalu `npm run dev`. Jalankan `npm run lint` dan `npm run build` sebelum merilis.

## Aktifkan admin untuk proyek portfolio

Proyek Supabase [portfolio](https://supabase.com/dashboard/project/kxoqdjyfcxlhkpkarhsl) sudah memiliki tabel, data awal, kebijakan akses, dan dua bucket. Tidak perlu menjalankan ulang skrip instalasi.

1. Buka [Authentication → Users](https://supabase.com/dashboard/project/kxoqdjyfcxlhkpkarhsl/auth/users). Pilih **Add user → Create new user**. Masukkan email sendiri dan kata sandi unik. Selesaikan konfirmasi email bila diperlukan.
2. Buka akun tersebut, pastikan alamatnya milikmu, kemudian salin **User UID**.
3. Buka [SQL Editor](https://supabase.com/dashboard/project/kxoqdjyfcxlhkpkarhsl/sql/new). Ganti `UUID_AKUN_SENDIRI` di bawah dengan UID tadi. Perintah ini memberikan hak pengelola kepada satu akun.

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
    || '{"portfolio_admin":true}'::jsonb
where id = 'UUID_AKUN_SENDIRI'::uuid
returning id, raw_app_meta_data->>'portfolio_admin' as admin;
```

4. Pastikan hasilnya satu baris dengan UID milikmu dan `admin = true`. Masuk melalui [login lokal](http://127.0.0.1:5189/admin/login) atau jalur `/admin/login` di situs yang sedang berjalan. Jika sudah masuk, keluar dan masuk lagi untuk memperbarui token.
5. Buka **Profil & bahasa → Profil**. Ubah pembuka dan bio Indonesia serta Inggris, lalu pilih **Simpan**. Pisahkan paragraf dengan baris baru. Buka ulang halaman publik dan cek kedua bahasa.

## Kelola konten

- Tambah, edit, atau hapus data Indonesia dari menu Proyek, Pengalaman, Pencapaian, dan Galeri. Angka urutan kecil tampil lebih dahulu. Foto Profil mendukung beberapa gambar.
- Pilih **Profil & bahasa** lalu pilih bagian dan entri untuk memperbarui terjemahan. Jika teks Indonesia berubah, sesuaikan terjemahannya. Kolom Inggris kosong menggunakan teks Indonesia. Nama teknologi tetap sesuai ejaan aslinya.
- Data publik bisa dibaca pengunjung. Hanya unggah materi yang boleh dipublikasikan. Menghapus entri galeri tidak menghapus berkas Cloudinary. Periksa apakah berkas masih digunakan sebelum membersihkannya.
- Sampul proyek bisa berupa gambar atau video. Tiga proyek tanpa gambar serta pratinjau Api Banaspati memakai ilustrasi lokal di `src/components/Cover.jsx`.
- Nama dan kontak ada di `src/pages/Home.jsx`. Tema serta bahasa tersimpan di browser. Tekan dan seret karakter. Buat gerakan melingkar atau gunakan roda mouse sambil menahan karakter untuk memutarnya. Gunakan panah kiri, kanan, dan atas untuk menggerakkan karakter lewat keyboard. Coba ketuk gunung, matahari atau bulan, burung, dan danau.
- Foto profil berganti setiap 5,5 detik saat terlihat jika tersedia beberapa gambar. Ketuk untuk maju atau gunakan tombol panah kiri dan kanan. Efek sorot warna mengikuti kursor. Jika hanya ada satu foto, ketuk untuk mengunci atau melepas warna. Untuk menjaga tulisan latar tetap terlihat, unggah potret 4:5 dengan latar transparan.

## Konfigurasi Supabase dan Cloudinary

Di komputer ini, pertahankan nilai Supabase yang sudah ada di `.env.local` dan tambahkan tiga baris Cloudinary. Pada instalasi baru, salin [.env.example](.env.example) menjadi `.env.local` di sebelah `package.json`. `.env.local` diabaikan Git. Pada komputer ini nilainya menggantikan konfigurasi proyek lama di `.env`. Untuk mesin lain dan hosting, isi variabel build berikut lalu restart Vite atau build ulang.

```dotenv
VITE_SUPABASE_URL=https://kxoqdjyfcxlhkpkarhsl.supabase.co
VITE_SUPABASE_ANON_KEY=GANTI_DENGAN_PUBLISHABLE_KEY
VITE_PORTFOLIO_OFFLINE=false
VITE_SITE_URL=https://komanganrasansya.vercel.app

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Ambil publishable key dari [API Keys](https://supabase.com/dashboard/project/kxoqdjyfcxlhkpkarhsl/settings/api-keys). Jangan gunakan secret atau service_role di frontend. Sesuaikan domain sitemap bila berubah.

Setel `VITE_PORTFOLIO_OFFLINE=true` jika ingin melihat data bawaan tanpa Supabase. Login dinonaktifkan dalam mode ini. Setiap koleksi memakai [data bawaan](src/lib/portfolioDefaults.js) saat permintaan gagal. Respons kosong yang berhasil menyembunyikan koleksi.

[SQL instalasi](supabase-setup.sql) tersedia untuk proyek baru. Skrip akan mengisi koleksi awal yang kosong. Jangan jalankan ulang jika sengaja mengosongkan koleksi.

### Menyiapkan layanan

1. Di Supabase, buka proyek yang sama untuk URL dan key. Salin **Project URL** dari **Connect** dan **Publishable key** dari **Settings → API Keys**. Nama variabel tetap `VITE_SUPABASE_ANON_KEY`. Jika membuat proyek baru, jalankan [SQL instalasi](supabase-setup.sql) di SQL Editor proyek itu, lalu ikuti bagian aktivasi admin di atas pada proyek yang sama. Proyek portfolio saat ini sudah memiliki kolom cerita dan ID Cloudinary.
2. Masuk ke [Cloudinary Console](https://console.cloudinary.com/). Pilih product environment yang akan digunakan. Salin **Cloud name** ke `CLOUDINARY_CLOUD_NAME`. Buka **Settings → API Keys**, buat satu pasangan key atau gunakan pasangan yang sudah ada. Salin **API Key** dan **API Secret** ke dua variabel sisanya. Tidak perlu unsigned upload preset.
3. Simpan rahasia hanya di server. Jangan beri awalan `VITE_` pada nilai Cloudinary, memasukkan rahasia ke Git, atau mengirimkannya lewat chat. [Tanda tangan unggahan](https://cloudinary.com/documentation/authentication_signatures) dibuat oleh [fungsi server](api/gallery-sign.js) setelah memeriksa token pengguna dan hak admin di Supabase. Browser menerima tanda tangan, nama cloud, parameter unggahan dan API key publik. API secret tetap di server.
4. Hentikan lalu jalankan ulang `npm run dev`. Gunakan alamat yang muncul di terminal. Vite melayani `/api/gallery-sign` saat dev dan preview. Untuk Vercel, tambahkan ketujuh variabel di **Project Settings → Environment Variables** pada lingkungan yang dipakai, tandai API secret sebagai sensitif dan deploy ulang dari akar repo. Pastikan [fungsi Node](https://vercel.com/docs/functions/runtimes/node-js) ikut terpasang. Hosting statis yang hanya menyajikan `dist` memerlukan server terpisah untuk jalur API tersebut.
5. Masuk di `/admin/login`, buka **Galeri → Tambah foto**. Isi judul dan cerita, pilih JPG, PNG atau WebP, atur urutan lalu simpan. Di **Profil & bahasa → Galeri**, tambahkan terjemahan bila perlu. Empat urutan pertama tampil di beranda. Buka `/gallery`, pilih foto dan periksa ceritanya. Gunakan tombol panah untuk berpindah dan Esc untuk menutup.
6. Cek aset di Media Library dengan public ID berawalan `portfolio/gallery/`. Browser mengompresi gambar hingga sisi terpanjang 1600 piksel sebelum mengunggah. Supabase hanya menyimpan URL HTTPS, public ID, judul, cerita, terjemahan dan urutan galeri. Gambar lokal lama tetap berfungsi. Untuk memindahkannya, gunakan **Edit → Ganti gambar**. Foto profil dan media proyek baru juga menggunakan Cloudinary.

### Jika unggahan gagal

- **401 atau 403** — keluar dan masuk kembali, lalu cek UID serta `app_metadata.portfolio_admin` pada akun dan proyek yang sesuai.
- **503 atau konfigurasi belum lengkap** — cek nama variabel, akses server ke Supabase, lalu restart Vite atau deploy ulang.
- **Respons HTML atau 404 dari API** — pastikan permintaan POST sampai ke fungsi server dan tidak diarahkan ke halaman React.
- **Invalid Signature** — periksa pasangan key, secret, cloud name dan jam server.
- Jika Cloudinary berhasil tetapi penyimpanan cerita gagal, coba **Simpan** lagi di formulir yang sama. Mengganti foto, membatalkan setelah unggah atau menghapus entri bisa meninggalkan aset di Cloudinary. Hapus secara manual hanya setelah memastikan aset tidak dipakai lagi.


## Musik dan lirik

### Unggah dari admin

Buka **Musik → Tambah lagu** di /admin/music. Pilih FLAC, MP3, M4A, WAV, OGG atau AAC, lalu periksa pratinjau. Jika perlu, impor lirik UTF-8 berformat LRC atau TXT. Isi judul dan artis, pilih sampul persegi bila ada dan tentukan urutan. LRC bisa mengisi kolom judul, artis dan album yang masih kosong lewat tag ti, ar dan al. Klik baris lirik di pratinjau untuk memeriksa waktunya.

Contoh LRC yang dapat disimpan sebagai lagu.lrc

```text
[ti:Sore di Sanur]
[ar:Contoh audio]
[al:Senja]
[00:00.00]Langit berubah warna
[00:03.00]Ombak datang
[00:07.50]Di garis pantai
```

TXT tanpa penanda waktu hanya tampil sebagai teks. Lirik mengikuti posisi elemen audio saat diputar, dijeda atau digeser. Tidak ada pencarian lirik eksternal untuk lagu unggahan. Pilih Simpan lagu untuk memublikasikan. Hanya gunakan materi yang boleh dibagikan. Audio dan sampul dapat diakses publik. Perubahan pada beranda terlihat setelah memuat ulang.

Saat memilih FLAC, admin membaca tag Vorbis untuk judul, artis, album dan lirik, serta blok PICTURE untuk sampul JPEG, PNG atau WebP. Lirik bertanda waktu diutamakan. Lirik biasa tidak memiliki sinkronisasi. Kamu bisa mengganti sampul, mengabaikannya atau mengimpor LRC sendiri. Periksa isian sebelum menyimpan, terutama saat mengganti file lagu lama. File asli di perangkat tetap utuh. Salinan yang diunggah berisi audio FLAC tanpa pengodean ulang dan tanpa sampul tertanam. Sampul dikirim sebagai gambar terpisah. Tidak perlu API key tambahan. Jika unggahan sebelumnya ditolak karena sampul, pilih ulang file asli dan simpan setelah aplikasi diperbarui.

Audio disimpan di Cloudinary sebagai resource video di portfolio/music. Untuk FLAC dan WAV, pemutar mencoba versi MP3 192 kbps lalu file asli jika versi tersebut gagal dimuat. Batas ukuran file mengikuti akun Cloudinary dan jalur unggah langsung. MP3 merupakan pilihan praktis bila FLAC terlalu besar. Admin bisa mengedit tanpa unggah ulang dan menghapus entri beserta aset yang dikelola. Periksa Media Library bila muncul peringatan pembersihan.

Metadata dan lirik disimpan di Supabase music_tracks. Proyek saat ini sudah memiliki tabel dan kebijakan admin. Untuk instalasi baru gunakan supabase-setup.sql. Deploy frontend bersama fungsi gallery-sign dan cloudinary-delete yang sudah mendukung folder music.

### Spotify cadangan

Jika belum ada lagu unggahan, Spotify tetap dapat ditampilkan.

Di Admin → Profil dan terjemahan → Profil, masukkan tautan publik lagu, album, atau playlist Spotify. Kosongkan untuk menyembunyikan pemutar. Daftar manual lama dan riwayat ListenBrainz tidak menentukan lirik lagi. Data lama tidak dihapus.

[Spotify IFrame API](https://developer.spotify.com/documentation/embeds/references/iframe-api) memberikan ID dan posisi pemutaran. Setelah play, /api/track membaca metadata publik Spotify dan browser mencari lirik di [LRCLIB](https://lrclib.net/docs). Pastikan fungsi api/track.js ikut di-deploy. Jika struktur metadata berubah, periksa fungsi ini. Pemutar menerima pesan langsung dari iframe Spotify dengan validasi origin dan jendela sumber. Saat Spotify mengubah protokol pesan, cek ready, load_complete_ack, playback_started dan playback_update. Uji melalui npm run preview karena mode ini juga memakai header keamanan dari vercel.json. Pastikan /api/track mengembalikan JSON dan sampul tampil setelah memutar dua lagu berbeda.

Untuk lagu penuh dengan penanda waktu, sorotan mengikuti posisi pemutar. Cuplikan Spotify tidak memberi posisi awal dalam lagu asli. Ketuk baris yang sedang terdengar untuk menyelaraskannya. Bila hanya lirik biasa tersedia, lirik dapat digulir manual.

## Gambar

Browser mencoba WebP sebelum unggah dan mempertahankan file asli jika hasilnya lebih besar. Batas target sisi terpanjang 1200 px untuk profil dan 1600 px untuk proyek atau galeri. GIF dan video dilewatkan. Halaman publik meminta varian Cloudinary sesuai lebar layar untuk URL gambar standar berversi. URL asli tetap tersimpan di database.
