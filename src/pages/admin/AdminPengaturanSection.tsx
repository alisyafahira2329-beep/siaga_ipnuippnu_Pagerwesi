import React, { useState } from 'react';
import { Archive, CheckCircle2, KeyRound, Save } from 'lucide-react';
import { apiFetch, getAuthToken } from '../../lib/api';
import type { PengaturanSitus, PublicAdminInfo } from '../../types';

interface AdminPengaturanSectionProps {
  admin: PublicAdminInfo;
  pengaturan: PengaturanSitus;
  storageMode: 'supabase' | 'local';
  onUpdatedAdmin: (admin: PublicAdminInfo) => void;
  onRefresh: () => Promise<void>;
}

export function AdminPengaturanSection({
  admin,
  pengaturan,
  storageMode,
  onUpdatedAdmin,
  onRefresh,
}: AdminPengaturanSectionProps) {
  // Org settings state
  const [namaOrg, setNamaOrg] = useState(pengaturan.nama_organisasi);
  const [deskripsi, setDeskripsi] = useState(pengaturan.deskripsi_singkat);
  const [visi, setVisi] = useState(pengaturan.visi);
  const [misi, setMisi] = useState(pengaturan.misi);
  const [alamat, setAlamat] = useState(pengaturan.alamat_sekretariat);
  const [email, setEmail] = useState(pengaturan.email_kontak);
  const [wa, setWa] = useState(pengaturan.whatsapp_admin);
  const [ketuaIpnu, setKetuaIpnu] = useState(pengaturan.ketua_ipnu);
  const [ketuaIppnu, setKetuaIppnu] = useState(pengaturan.ketua_ippnu);
  const [savingOrg, setSavingOrg] = useState(false);
  const [orgSaved, setOrgSaved] = useState(false);

  // Admin account settings state
  const [namaLengkap, setNamaLengkap] = useState(admin.nama_lengkap);
  const [jabatan, setJabatan] = useState(admin.jabatan);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingAcc, setSavingAcc] = useState(false);
  const [accMessage, setAccMessage] = useState<string | null>(null);
  const [accError, setAccError] = useState<string | null>(null);
  const [downloadingZip, setDownloadingZip] = useState(false);

  const handleSaveOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingOrg(true);
    setOrgSaved(false);
    try {
      await apiFetch('/api/pengaturan', {
        method: 'PUT',
        body: JSON.stringify({
          nama_organisasi: namaOrg,
          deskripsi_singkat: deskripsi,
          visi,
          misi,
          alamat_sekretariat: alamat,
          email_kontak: email,
          whatsapp_admin: wa,
          ketua_ipnu: ketuaIpnu,
          ketua_ippnu: ketuaIppnu,
        }),
      });
      await onRefresh();
      setOrgSaved(true);
    } finally {
      setSavingOrg(false);
    }
  };

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAcc(true);
    setAccMessage(null);
    setAccError(null);
    try {
      const res = await apiFetch<{ admin: PublicAdminInfo }>('/api/auth/account', {
        method: 'PUT',
        body: JSON.stringify({
          nama_lengkap: namaLengkap,
          jabatan,
          current_password: currentPassword || undefined,
          new_password: newPassword || undefined,
        }),
      });
      onUpdatedAdmin(res.admin);
      setCurrentPassword('');
      setNewPassword('');
      setAccMessage('Pengaturan akun admin berhasil diperbarui.');
    } catch (err) {
      setAccError((err as Error).message);
    } finally {
      setSavingAcc(false);
    }
  };

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    try {
      const token = getAuthToken();
      const res = await fetch('/api/export-project', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Gagal mengunduh arsip proyek.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'SIAGA-IPNU-IPPNU-PAGERWESI.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingZip(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl text-[#111827]">
          Pengaturan Website & Akun Admin
        </h1>
        <p className="text-sm text-[#6B7280]">
          Kelola identitas Pimpinan Ranting IPNU-IPPNU Desa Pagerwesi, akun admin, dan paket proyek Vercel.
        </p>
      </div>

      {/* Mode Penyimpanan & Unduh Paket Proyek ZIP */}
      <div className="bg-white rounded-xl border border-[#E5E8DF] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#0B6B3A]">
            Mode Database Saat Ini:{' '}
            {storageMode === 'supabase'
              ? 'Supabase PostgreSQL & Storage (Cloud Aktif)'
              : 'Penyimpanan Lokal Preview (Siap dihubungkan ke Supabase)'}
          </p>
          <p className="text-xs text-[#4B5563] mt-1">
            Unduh seluruh source code proyek dalam satu folder utama{' '}
            <code className="font-mono bg-[#F3F5EE] px-1.5 py-0.5 rounded">
              SIAGA-IPNU-IPPNU-PAGERWESI/
            </code>{' '}
            siap dibuka di VS Code dan di-deploy ke Vercel.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadZip}
          disabled={downloadingZip}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B6B3A] hover:bg-[#08522C] text-white text-xs sm:text-sm font-semibold min-h-[42px] shrink-0 cursor-pointer"
        >
          <Archive className="w-4 h-4" />
          {downloadingZip ? 'Menyiapkan ZIP...' : 'Unduh ZIP Proyek'}
        </button>
      </div>

      {/* Form Organisasi */}
      <form
        onSubmit={handleSaveOrg}
        className="bg-white rounded-xl border border-[#E5E8DF] p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-[#111827]">
            Identitas IPNU-IPPNU Desa Pagerwesi
          </h2>
          {orgSaved && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B6B3A]">
              <CheckCircle2 className="w-4 h-4" />
              Tersimpan
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1">
              Nama Organisasi
            </label>
            <input
              type="text"
              value={namaOrg}
              onChange={(e) => setNamaOrg(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1">
              Nomor WhatsApp Admin (62...)
            </label>
            <input
              type="text"
              value={wa}
              onChange={(e) => setWa(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1">
              Ketua PR IPNU Desa Pagerwesi
            </label>
            <input
              type="text"
              value={ketuaIpnu}
              onChange={(e) => setKetuaIpnu(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1">
              Ketua PR IPPNU Desa Pagerwesi
            </label>
            <input
              type="text"
              value={ketuaIppnu}
              onChange={(e) => setKetuaIppnu(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1">
              Alamat Sekretariat
            </label>
            <input
              type="text"
              value={alamat}
              onChange={(e) => setAlamat(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1">
              Email Resmi
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#374151] mb-1">
            Sambutan / Pengenalan Singkat
          </label>
          <textarea
            rows={3}
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1">
              Visi Organisasi
            </label>
            <textarea
              rows={3}
              value={visi}
              onChange={(e) => setVisi(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1">
              Misi Organisasi (1 baris per poin)
            </label>
            <textarea
              rows={3}
              value={misi}
              onChange={(e) => setMisi(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingOrg}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B6B3A] hover:bg-[#08522C] text-white text-sm font-semibold cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {savingOrg ? 'Menyimpan...' : 'Simpan Informasi Organisasi'}
        </button>
      </form>

      {/* Form Akun Admin */}
      <form
        onSubmit={handleSaveAccount}
        className="bg-white rounded-xl border border-[#E5E8DF] p-6 space-y-4"
      >
        <h2 className="font-display font-bold text-lg text-[#111827] flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-[#0B6B3A]" />
          Keamanan Akun Admin ({admin.username})
        </h2>

        {accMessage && (
          <div className="p-3 rounded-lg bg-[#ECF5EF] text-xs text-[#0B6B3A] font-medium">
            {accMessage}
          </div>
        )}
        {accError && (
          <div className="p-3 rounded-lg bg-red-50 text-xs text-red-700">{accError}</div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1">
              Nama Lengkap Admin
            </label>
            <input
              type="text"
              value={namaLengkap}
              onChange={(e) => setNamaLengkap(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1">
              Jabatan
            </label>
            <input
              type="text"
              value={jabatan}
              onChange={(e) => setJabatan(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1">
              Password Saat Ini (wajib jika mengganti password)
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1">
              Password Baru (min. 8 karakter)
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingAcc}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#D8DDD0] hover:bg-[#F3F5EE] text-[#111827] text-sm font-semibold cursor-pointer"
        >
          {savingAcc ? 'Memperbarui...' : 'Perbarui Akun Admin'}
        </button>
      </form>
    </div>
  );
}
