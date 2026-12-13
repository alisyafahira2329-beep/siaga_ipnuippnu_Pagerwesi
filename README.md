# SIAGA IPNU-IPPNU Desa Pagerwesi


**Sistem Informasi Agenda dan Kegiatan IPNU-IPPNU Desa Pagerwesi** — Website resmi Pimpinan Ranting Ikatan Pelajar Nahdlatul Ulama (IPNU) dan Ikatan Pelajar Putri Nahdlatul Ulama (IPPNU) Desa Pagerwesi.

---

## Fitur Utama

### Portal Publik (Tanpa Login)
1. **Beranda**: Identitas organisasi NU, IPNU, IPPNU Desa Pagerwesi, visi & misi, ringkasan agenda terdekat, pengumuman terbaru, dan kegiatan terlaksana.
2. **Jadwal Kegiatan**: Daftar agenda Desa Pagerwesi dan informasi kegiatan cabang/desa lain yang dapat diikuti, pencarian, filter sumber/kategori, detail kegiatan, serta tombol **Bagikan ke WhatsApp** aktif (`wa.me`).
3. **Pengumuman**: Daftar pengumuman resmi organisasi beserta poster/gambar yang dapat diperbesar.
4. **Riwayat & Dokumentasi Terintegrasi**: Seluruh kegiatan berstatus `Selesai` tampil lengkap bersama cerita kegiatan dan galeri multi-foto dokumentasi (dengan penampil foto Lightbox).
5. **Kontak**: Informasi sekretariat, tautan WhatsApp pengurus, dan formulir pengiriman pesan langsung ke dashboard admin.

### Dashboard Admin (Khusus Pengurus Terautentikasi)
1. **Dashboard**: Ringkasan total kegiatan, akan datang, selesai, pengumuman, pesan masuk, dan surat undangan.
2. **Jadwal Kegiatan**: Tambah, edit, hapus agenda serta tombol **Tandai Selesai** (mengubah status kegiatan yang sama ke Riwayat tanpa duplikasi data).
3. **Riwayat**: Kelola kegiatan selesai, unggah banyak foto dokumentasi sekaligus, dan hapus foto tertentu.
4. **Pengumuman**: Kelola pengumuman dengan status `Dipublikasikan` atau `Draft`.
5. **Pesan Masuk**: Baca detail pesan pengunjung, tandai sudah dibaca, hapus, dan **Balas via WhatsApp**.
6. **Surat Masuk / Undangan**: Catat undangan dari PC/PAC/organisasi lain, unggah lampiran PDF/gambar, ubah status, serta salin undangan ke Jadwal Kegiatan Luar.
7. **Laporan**: Filter berdasarkan jenis, rentang tanggal, status, dan pencarian; **Cetak / Simpan PDF** dengan kop resmi organisasi; serta **Ekspor Excel (.csv)**.
8. **Pengaturan**: Ubah profil organisasi Desa Pagerwesi, perbarui password admin (hash `scrypt`), dan unduh arsip ZIP proyek (`SIAGA-IPNU-IPPNU-PAGERWESI.zip`).

---

## Menjalankan Proyek di VS Code (Lokal)

1. Ekstrak folder `SIAGA-IPNU-IPPNU-PAGERWESI` dan buka folder tersebut di **VS Code**.
2. Pastikan **Node.js versi 20+** sudah terpasang.
3. Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
4. Instal seluruh dependensi:
   ```bash
   npm install
   ```
5. Jalankan aplikasi dalam mode pengembangan:
   ```bash
   npm run dev
   ```
6. Buka browser pada `http://localhost:3000`.
   *(Jika `SUPABASE_URL` belum diisi pada `.env`, aplikasi otomatis memakai mode penyimpanan lokal di `database/local-db.json` agar dapat langsung diuji di komputer Anda).*

---

## Panduan Membuat Database Supabase

1. Masuk ke [https://supabase.com](https://supabase.com) dan klik **New Project**.
2. Isi nama proyek (misal `siaga-pagerwesi`), buat password database, pilih region terdekat (misal Singapore), lalu klik **Create new project**.
3. Setelah proyek siap, buka menu **SQL Editor** di sidebar kiri -> klik **New query**.
4. Salin seluruh isi file `database/schema.sql` dari proyek ini, tempelkan ke editor SQL, lalu klik **Run**.
   - Script ini akan membuat tabel: `admins`, `kegiatan`, `dokumentasi`, `pengumuman`, `pesan_masuk`, `surat_masuk`, `pengaturan_situs`, mengaktifkan **Row Level Security (RLS)**, dan membuat bucket storage `siaga-media`.
5. Ambil kredensial proyek Anda di menu **Project Settings -> API**:
   - `Project URL` -> isi ke `SUPABASE_URL`
   - `service_role` secret key -> isi ke `SUPABASE_SERVICE_ROLE_KEY` *(hanya disimpan di server/Vercel Environment Variables, jangan ditaruh di frontend!)*.

---

## Panduan Membuat Akun Admin Awal

Ada 2 cara aman untuk membuat akun admin:

1. **Melalui Halaman Aktivasi Admin Pertama (Direkomendasikan)**:
   - Pastikan `ADMIN_PASSWORD` di environment dikosongkan.
   - Buka website -> klik **Portal Admin**.
   - Karena belum ada akun admin di database, formulir **Aktivasi Admin Pertama** akan muncul.
   - Isi username, nama lengkap, dan password (minimal 8 karakter). Password otomatis di-hash dengan `scrypt` + random salt sebelum disimpan ke tabel `admins`.
   - Setelah akun dibuat, halaman aktivasi otomatis terkunci permanen.
2. **Melalui Environment Variables**:
   - Isi `ADMIN_USERNAME` dan `ADMIN_PASSWORD` di `.env` atau Vercel Environment Variables. Kredensial ini akan langsung aktif untuk login.

---

## Panduan Hosting ke GitHub & Vercel (Langkah demi Langkah)

1. **Upload Proyek ke GitHub**:
   - Buat repository baru di [https://github.com](https://github.com) (misal `siaga-ipnu-ippnu-pagerwesi`).
   - Pastikan file `.env` tidak ikut ter-upload (sudah otomatis diabaikan oleh `.gitignore`).
   - Jalankan perintah di terminal VS Code:
     ```bash
     git init
     git add .
     git commit -m "Initial commit SIAGA IPNU-IPPNU Desa Pagerwesi"
     git branch -M main
     git remote add origin https://github.com/USERNAME_ANDA/siaga-ipnu-ippnu-pagerwesi.git
     git push -u origin main
     ```

2. **Hubungkan Repository ke Vercel**:
   - Buka [https://vercel.com](https://vercel.com) dan login menggunakan akun GitHub.
   - Klik **Add New -> Project** -> pilih repository `siaga-ipnu-ippnu-pagerwesi` -> klik **Import**.
   - Framework Preset otomatis terdeteksi sebagai **Vite** (konfigurasi `vercel.json` sudah disiapkan untuk React SPA + `/api/index.ts` Serverless Function).

3. **Atur Environment Variables di Vercel**:
   Sebelum klik Deploy, buka bagian **Environment Variables** dan tambahkan:
   - `SUPABASE_URL` = URL proyek Supabase Anda
   - `SUPABASE_SERVICE_ROLE_KEY` = Service Role Key Supabase Anda
   - `SUPABASE_STORAGE_BUCKET` = `siaga-media`
   - `SESSION_SECRET` = string acak panjang (minimal 32 karakter) untuk menandatangani token sesi admin
   - *(Opsional)* `ADMIN_USERNAME` dan `ADMIN_PASSWORD` jika ingin mengelola login admin lewat env var.

4. **Deploy**:
   - Klik **Deploy** dan tunggu hingga proses build selesai.
   - Website SIAGA IPNU-IPPNU Desa Pagerwesi siap diakses online, lengkap dengan API Serverless Vercel, database Supabase, upload dokumentasi ke cloud storage, dan routing halaman detail tanpa error 404.
