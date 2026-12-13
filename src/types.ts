export type SumberKegiatan = 'desa_pagerwesi' | 'luar_organisasi';
export type StatusKegiatan = 'akan_datang' | 'selesai';
export type StatusPengumuman = 'published' | 'draft';
export type StatusSurat = 'baru' | 'ditindaklanjuti' | 'selesai';

export interface DokumentasiItem {
  id: string;
  kegiatan_id: string;
  foto_url: string;
  keterangan: string;
  urutan: number;
  created_at: string;
}

export interface KegiatanItem {
  id: string;
  judul: string;
  tanggal_pelaksanaan: string;
  waktu_pelaksanaan: string;
  lokasi: string;
  penyelenggara: string;
  sumber_kegiatan: SumberKegiatan;
  kategori: string;
  deskripsi: string;
  poster_url: string | null;
  status: StatusKegiatan;
  tautan_eksternal: string | null;
  created_at: string;
  updated_at: string;
  dokumentasi?: DokumentasiItem[];
}

export interface PengumumanItem {
  id: string;
  judul: string;
  isi: string;
  tanggal_publikasi: string;
  gambar_url: string | null;
  status: StatusPengumuman;
  penulis: string;
  created_at: string;
  updated_at: string;
}

export interface PesanMasukItem {
  id: string;
  nama_pengirim: string;
  asal_organisasi: string;
  nomor_wa: string;
  subjek: string;
  isi: string;
  tanggal_kirim: string;
  sudah_dibaca: boolean;
  created_at: string;
}

export interface SuratMasukItem {
  id: string;
  nama_pengirim: string;
  asal_organisasi: string;
  perihal: string;
  tanggal_surat: string;
  tanggal_pelaksanaan: string | null;
  lokasi: string;
  isi_undangan: string;
  lampiran_url: string | null;
  lampiran_nama: string | null;
  status: StatusSurat;
  created_at: string;
  updated_at: string;
}

export interface PengaturanSitus {
  id: string;
  nama_organisasi: string;
  deskripsi_singkat: string;
  visi: string;
  misi: string;
  alamat_sekretariat: string;
  email_kontak: string;
  whatsapp_admin: string;
  ketua_ipnu: string;
  ketua_ippnu: string;
  updated_at: string;
}

export interface PublicAdminInfo {
  id: string;
  username: string;
  nama_lengkap: string;
  jabatan: string;
}

export interface DashboardData {
  storageMode: 'supabase' | 'local';
  stats: {
    totalKegiatan: number;
    akanDatang: number;
    selesai: number;
    totalPengumuman: number;
    pengumumanPublished: number;
    totalPesan: number;
    pesanBelumDibaca: number;
    totalSurat: number;
    suratBaru: number;
  };
  recentKegiatan: KegiatanItem[];
  recentPesan: PesanMasukItem[];
  recentSurat: SuratMasukItem[];
}

export interface PublicBootstrap {
  pengaturan: PengaturanSitus;
  upcomingKegiatan: KegiatanItem[];
  recentHistory: KegiatanItem[];
  latestPengumuman: PengumumanItem[];
  stats: {
    akanDatang: number;
    selesai: number;
    pengumuman: number;
  };
}
