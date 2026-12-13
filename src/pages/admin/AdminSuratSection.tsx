import React, { useState } from 'react';
import { CalendarPlus, Edit3, ExternalLink, Plus, Trash2, Upload, X } from 'lucide-react';
import { apiFetch, uploadMediaFile } from '../../lib/api';
import { formatTanggalID } from '../../lib/format';
import type { StatusSurat, SuratMasukItem } from '../../types';

interface AdminSuratSectionProps {
  items: SuratMasukItem[];
  onRefresh: () => Promise<void>;
}

export function AdminSuratSection({ items, onRefresh }: AdminSuratSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SuratMasukItem | null>(null);
  const [namaPengirim, setNamaPengirim] = useState('');
  const [asalOrganisasi, setAsalOrganisasi] = useState('');
  const [perihal, setPerihal] = useState('');
  const [tanggalSurat, setTanggalSurat] = useState('');
  const [tanggalPelaksanaan, setTanggalPelaksanaan] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [isiUndangan, setIsiUndangan] = useState('');
  const [lampiranUrl, setLampiranUrl] = useState('');
  const [lampiranNama, setLampiranNama] = useState('');
  const [status, setStatus] = useState<StatusSurat>('baru');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setNamaPengirim('');
    setAsalOrganisasi('');
    setPerihal('');
    setTanggalSurat(new Date().toISOString().slice(0, 10));
    setTanggalPelaksanaan('');
    setLokasi('');
    setIsiUndangan('');
    setLampiranUrl('');
    setLampiranNama('');
    setStatus('baru');
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (item: SuratMasukItem) => {
    setEditing(item);
    setNamaPengirim(item.nama_pengirim);
    setAsalOrganisasi(item.asal_organisasi);
    setPerihal(item.perihal);
    setTanggalSurat(item.tanggal_surat.slice(0, 10));
    setTanggalPelaksanaan(item.tanggal_pelaksanaan ? item.tanggal_pelaksanaan.slice(0, 10) : '');
    setLokasi(item.lokasi);
    setIsiUndangan(item.isi_undangan);
    setLampiranUrl(item.lampiran_url || '');
    setLampiranNama(item.lampiran_nama || '');
    setStatus(item.status);
    setError(null);
    setModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadMediaFile(file, 'surat');
      setLampiranUrl(url);
      setLampiranNama(file.name);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        nama_pengirim: namaPengirim,
        asal_organisasi: asalOrganisasi,
        perihal,
        tanggal_surat: tanggalSurat,
        tanggal_pelaksanaan: tanggalPelaksanaan || null,
        lokasi,
        isi_undangan: isiUndangan,
        lampiran_url: lampiranUrl || null,
        lampiran_nama: lampiranNama || null,
        status,
      };
      if (editing) {
        await apiFetch(`/api/surat/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/api/surat', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handlePublishToExternalSchedule = async (item: SuratMasukItem) => {
    setNotice(null);
    await apiFetch('/api/kegiatan', {
      method: 'POST',
      body: JSON.stringify({
        judul: item.perihal,
        tanggal_pelaksanaan:
          item.tanggal_pelaksanaan || new Date().toISOString().slice(0, 10),
        waktu_pelaksanaan: '08:00 WIB - Selesai',
        lokasi: item.lokasi || 'Menyesuaikan Undangan',
        penyelenggara: item.asal_organisasi,
        sumber_kegiatan: 'luar_organisasi',
        kategori: 'Undangan Eksternal',
        deskripsi: item.isi_undangan,
        status: 'akan_datang',
      }),
    });
    await apiFetch(`/api/surat/${item.id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'ditindaklanjuti' }),
    });
    await onRefresh();
    setNotice(
      `Undangan "${item.perihal}" berhasil disalin ke Jadwal Kegiatan (Info Cabang / Luar).`
    );
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/api/surat/${id}`, { method: 'DELETE' });
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-[#111827]">
            Surat Masuk & Undangan
          </h1>
          <p className="text-sm text-[#6B7280]">
            Arsip surat undangan kegiatan dari PC, PAC, atau organisasi lain beserta lampiran PDF/gambar.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B6B3A] hover:bg-[#08522C] text-white text-sm font-semibold min-h-[44px] cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          Catat Surat Masuk
        </button>
      </div>

      {notice && (
        <div className="p-3.5 rounded-xl bg-[#ECF5EF] border border-[#0B6B3A]/20 text-sm text-[#0B6B3A] font-medium">
          {notice}
        </div>
      )}

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl border border-[#E5E8DF] p-5 space-y-3"
          >
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280] mb-1">
                  <span className="font-semibold text-[#0B6B3A] uppercase">
                    {item.status === 'baru'
                      ? 'Baru'
                      : item.status === 'ditindaklanjuti'
                      ? 'Ditindaklanjuti'
                      : 'Selesai'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.asal_organisasi}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    Surat: {formatTanggalID(item.tanggal_surat)}
                  </span>
                </div>
                <h2 className="font-display font-bold text-base sm:text-lg text-[#111827]">
                  {item.perihal}
                </h2>
                <p className="text-xs text-[#4B5563] mt-1">
                  Pengirim: {item.nama_pengirim}
                  {item.tanggal_pelaksanaan
                    ? ` · Pelaksanaan: ${formatTanggalID(item.tanggal_pelaksanaan)}`
                    : ''}
                  {item.lokasi ? ` · Lokasi: ${item.lokasi}` : ''}
                </p>
                <p className="text-sm text-[#374151] mt-2 leading-relaxed">
                  {item.isi_undangan}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {item.lampiran_url && (
                  <a
                    href={item.lampiran_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D8DDD0] hover:bg-[#F3F5EE] text-xs font-semibold text-[#111827]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Buka Lampiran
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handlePublishToExternalSchedule(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#ECF5EF] hover:bg-[#0B6B3A] text-[#0B6B3A] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <CalendarPlus className="w-3.5 h-3.5" />
                  Salin ke Jadwal Luar
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#D8DDD0] text-xs font-medium cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-red-200 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Hapus
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-[#E5E8DF] max-w-2xl w-full p-6 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-lg text-[#111827]">
                {editing ? 'Edit Surat Masuk / Undangan' : 'Tambah Surat Masuk / Undangan'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-lg hover:bg-[#F3F5EE] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Nama Pengirim *
                  </label>
                  <input
                    type="text"
                    required
                    value={namaPengirim}
                    onChange={(e) => setNamaPengirim(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Asal Organisasi (PC/PAC/Lainnya) *
                  </label>
                  <input
                    type="text"
                    required
                    value={asalOrganisasi}
                    onChange={(e) => setAsalOrganisasi(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Perihal Undangan *
                </label>
                <input
                  type="text"
                  required
                  value={perihal}
                  onChange={(e) => setPerihal(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Tanggal Surat
                  </label>
                  <input
                    type="date"
                    required
                    value={tanggalSurat}
                    onChange={(e) => setTanggalSurat(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Tanggal Pelaksanaan
                  </label>
                  <input
                    type="date"
                    value={tanggalPelaksanaan}
                    onChange={(e) => setTanggalPelaksanaan(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Status Undangan
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as StatusSurat)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm bg-white"
                  >
                    <option value="baru">Baru</option>
                    <option value="ditindaklanjuti">Ditindaklanjuti</option>
                    <option value="selesai">Selesai</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Lokasi Kegiatan
                </label>
                <input
                  type="text"
                  value={lokasi}
                  onChange={(e) => setLokasi(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Isi Undangan / Ringkasan *
                </label>
                <textarea
                  required
                  rows={4}
                  value={isiUndangan}
                  onChange={(e) => setIsiUndangan(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Lampiran Surat (PDF atau Gambar, maks. 5 MB)
                </label>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#D8DDD0] bg-[#FAFBF7] text-xs font-semibold cursor-pointer">
                  <Upload className="w-4 h-4 text-[#0B6B3A]" />
                  {uploading ? 'Mengunggah...' : 'Unggah File Surat (PDF/JPG/PNG)'}
                  <input
                    type="file"
                    accept="application/pdf,image/jpeg,image/png,image/webp"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                {lampiranNama && (
                  <p className="mt-1 text-xs text-[#0B6B3A]">
                    Lampiran terunggah: {lampiranNama}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E8DF]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-lg border border-[#D8DDD0] text-sm font-medium cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="px-5 py-2.5 rounded-lg bg-[#0B6B3A] hover:bg-[#08522C] text-white text-sm font-semibold cursor-pointer"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Surat'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
