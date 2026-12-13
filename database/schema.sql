-- ============================================================================
-- SIAGA IPNU-IPPNU DESA PAGERWESI
-- Skema Database PostgreSQL untuk Supabase
-- Jalankan SQL ini di Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ============================================================================

-- Ekstensi UUID
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Tabel Admin (hanya diakses melalui backend / service_role)
CREATE TABLE IF NOT EXISTS public.admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  nama_lengkap TEXT NOT NULL DEFAULT 'Administrator Desa Pagerwesi',
  jabatan TEXT NOT NULL DEFAULT 'Pengurus Ranting IPNU-IPPNU',
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel Kegiatan (menyimpan jadwal akan datang & riwayat selesai pada 1 baris yang sama)
CREATE TABLE IF NOT EXISTS public.kegiatan (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judul TEXT NOT NULL,
  tanggal_pelaksanaan DATE NOT NULL,
  waktu_pelaksanaan TEXT NOT NULL DEFAULT '08:00 WIB - Selesai',
  lokasi TEXT NOT NULL,
  penyelenggara TEXT NOT NULL DEFAULT 'PR IPNU-IPPNU Desa Pagerwesi',
  sumber_kegiatan TEXT NOT NULL DEFAULT 'desa_pagerwesi'
    CHECK (sumber_kegiatan IN ('desa_pagerwesi', 'luar_organisasi')),
  kategori TEXT NOT NULL DEFAULT 'Kaderisasi',
  deskripsi TEXT NOT NULL,
  poster_url TEXT,
  status TEXT NOT NULL DEFAULT 'akan_datang'
    CHECK (status IN ('akan_datang', 'selesai')),
  tautan_eksternal TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabel Dokumentasi Foto (relasi many-to-one ke kegiatan)
CREATE TABLE IF NOT EXISTS public.dokumentasi (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kegiatan_id UUID NOT NULL REFERENCES public.kegiatan(id) ON DELETE CASCADE,
  foto_url TEXT NOT NULL,
  keterangan TEXT DEFAULT '',
  urutan INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_dokumentasi_kegiatan_id ON public.dokumentasi(kegiatan_id);
CREATE INDEX IF NOT EXISTS idx_kegiatan_status_tanggal ON public.kegiatan(status, tanggal_pelaksanaan DESC);

-- 4. Tabel Pengumuman
CREATE TABLE IF NOT EXISTS public.pengumuman (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judul TEXT NOT NULL,
  isi TEXT NOT NULL,
  tanggal_publikasi DATE NOT NULL DEFAULT CURRENT_DATE,
  gambar_url TEXT,
  status TEXT NOT NULL DEFAULT 'published'
    CHECK (status IN ('published', 'draft')),
  penulis TEXT NOT NULL DEFAULT 'Pengurus PR IPNU-IPPNU Desa Pagerwesi',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Tabel Pesan Masuk (dari formulir kontak publik)
CREATE TABLE IF NOT EXISTS public.pesan_masuk (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_pengirim TEXT NOT NULL,
  asal_organisasi TEXT DEFAULT '',
  nomor_wa TEXT NOT NULL,
  subjek TEXT NOT NULL,
  isi TEXT NOT NULL,
  tanggal_kirim TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sudah_dibaca BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Tabel Surat Masuk / Undangan (dari PC / PAC / organisasi lain)
CREATE TABLE IF NOT EXISTS public.surat_masuk (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_pengirim TEXT NOT NULL,
  asal_organisasi TEXT NOT NULL,
  perihal TEXT NOT NULL,
  tanggal_surat DATE NOT NULL DEFAULT CURRENT_DATE,
  tanggal_pelaksanaan DATE,
  lokasi TEXT DEFAULT '',
  isi_undangan TEXT NOT NULL,
  lampiran_url TEXT,
  lampiran_nama TEXT,
  status TEXT NOT NULL DEFAULT 'baru'
    CHECK (status IN ('baru', 'ditindaklanjuti', 'selesai')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Tabel Pengaturan Organisasi Desa Pagerwesi
CREATE TABLE IF NOT EXISTS public.pengaturan_situs (
  id TEXT PRIMARY KEY DEFAULT 'default',
  nama_organisasi TEXT NOT NULL DEFAULT 'Pimpinan Ranting IPNU-IPPNU Desa Pagerwesi',
  deskripsi_singkat TEXT NOT NULL DEFAULT 'Ikatan Pelajar Nahdlatul Ulama (IPNU) dan Ikatan Pelajar Putri Nahdlatul Ulama (IPPNU) Desa Pagerwesi hadir sebagai wadah pengkaderan pelajar, santri, dan pemuda Ahlussunnah wal Jamaah di Desa Pagerwesi.',
  visi TEXT NOT NULL DEFAULT 'Terwujudnya pelajar dan pelajar putri Desa Pagerwesi yang berilmu, berakhlak mulia, berwawasan kebangsaan, dan siap mengabdi bagi agama serta masyarakat.',
  misi TEXT NOT NULL DEFAULT E'1. Menyelenggarakan pengkaderan pelajar di Desa Pagerwesi secara terstruktur.\n2. Mengembangkan minat, bakat, literasi, dan kepedulian sosial kader.\n3. Mempererat ukhuwah Islamiyah dan sinergi dengan Banom NU Desa Pagerwesi.',
  alamat_sekretariat TEXT NOT NULL DEFAULT 'Gedung MWC/Ranting NU Desa Pagerwesi, Kec. Trucuk, Kab. Bojonegoro',
  email_kontak TEXT NOT NULL DEFAULT 'ipnuippnu.pagerwesi@gmail.com',
  whatsapp_admin TEXT NOT NULL DEFAULT '6281234567890',
  ketua_ipnu TEXT NOT NULL DEFAULT 'Ahmad Fauzi',
  ketua_ippnu TEXT NOT NULL DEFAULT 'Siti Nur Halimah',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.pengaturan_situs (id) VALUES ('default') ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Backend API menggunakan service_role key (bypass RLS secara aman di server).
-- Anon key hanya boleh membaca data publik dan mengirim pesan kontak.
-- ============================================================================

ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kegiatan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dokumentasi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pengumuman ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pesan_masuk ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.surat_masuk ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pengaturan_situs ENABLE ROW LEVEL SECURITY;

-- Kebijakan akses publik baca-saja untuk tabel publik
DROP POLICY IF EXISTS "Public read kegiatan" ON public.kegiatan;
CREATE POLICY "Public read kegiatan" ON public.kegiatan
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read dokumentasi" ON public.dokumentasi;
CREATE POLICY "Public read dokumentasi" ON public.dokumentasi
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read published pengumuman" ON public.pengumuman;
CREATE POLICY "Public read published pengumuman" ON public.pengumuman
  FOR SELECT USING (status = 'published');

DROP POLICY IF EXISTS "Public read pengaturan" ON public.pengaturan_situs;
CREATE POLICY "Public read pengaturan" ON public.pengaturan_situs
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public insert pesan_masuk" ON public.pesan_masuk;
CREATE POLICY "Public insert pesan_masuk" ON public.pesan_masuk
  FOR INSERT WITH CHECK (true);

-- Tabel admins, surat_masuk, dan read/update/delete pesan_masuk
-- tidak memiliki kebijakan untuk anon, sehingga terlindungi penuh.

-- ============================================================================
-- SUPABASE STORAGE BUCKET (untuk poster, dokumentasi foto, & lampiran PDF)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('siaga-media', 'siaga-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public view siaga-media" ON storage.objects;
CREATE POLICY "Public view siaga-media" ON storage.objects
  FOR SELECT USING (bucket_id = 'siaga-media');
