import React, { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Edit3,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { SafeImage } from '../../components/SafeImage';
import { apiFetch, uploadMediaFile } from '../../lib/api';
import { formatTanggalID } from '../../lib/format';
import type { KegiatanItem, StatusKegiatan, SumberKegiatan } from '../../types';

interface AdminKegiatanSectionProps {
  mode: 'jadwal' | 'riwayat';
  items: KegiatanItem[];
  onRefresh: () => Promise<void>;
}

const KATEGORI_OPTIONS = [
  'Kaderisasi',
  'Keagamaan',
  'Sosial',
  'Rapat & Organisasi',
  'Literasi & Pelajar',
  'Undangan Eksternal',
];

export function AdminKegiatanSection({
  mode,
  items,
  onRefresh,
}: AdminKegiatanSectionProps) {
  const targetStatus: StatusKegiatan = mode === 'jadwal' ? 'akan_datang' : 'selesai';
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<KegiatanItem | null>(null);

  // Form states
  const [judul, setJudul] = useState('');
  const [tanggal, setTanggal] = useState('');
  const [waktu, setWaktu] = useState('08:00 WIB - Selesai');
  const [lokasi, setLokasi] = useState('');
  const [penyelenggara, setPenyelenggara] = useState('PR IPNU-IPPNU Desa Pagerwesi');
  const [sumber, setSumber] = useState<SumberKegiatan>('desa_pagerwesi');
  const [kategori, setKategori] = useState('Kaderisasi');
  const [deskripsi, setDeskripsi] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [tautanEksternal, setTautanEksternal] = useState('');
  const [statusForm, setStatusForm] = useState<StatusKegiatan>(targetStatus);
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Documentation photo manager modal
  const [docModalItem, setDocModalItem] = useState<KegiatanItem | null>(null);
  const [uploadingDocs, setUploadingDocs] = useState(false);
  const [docCaption, setDocCaption] = useState('');
  const [docError, setDocError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return items
      .filter((k) => k.status === targetStatus)
      .filter((k) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          k.judul.toLowerCase().includes(q) ||
          k.lokasi.toLowerCase().includes(q) ||
          k.penyelenggara.toLowerCase().includes(q)
        );
      });
  }, [items, targetStatus, search]);

  const openCreate = () => {
    setEditing(null);
    setJudul('');
    setTanggal(new Date().toISOString().slice(0, 10));
    setWaktu('08:00 WIB - Selesai');
    setLokasi('Desa Pagerwesi');
    setPenyelenggara('PR IPNU-IPPNU Desa Pagerwesi');
    setSumber('desa_pagerwesi');
    setKategori('Kaderisasi');
    setDeskripsi('');
    setPosterUrl('');
    setTautanEksternal('');
    setStatusForm(targetStatus);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (item: KegiatanItem) => {
    setEditing(item);
    setJudul(item.judul);
    setTanggal(item.tanggal_pelaksanaan.slice(0, 10));
    setWaktu(item.waktu_pelaksanaan);
    setLokasi(item.lokasi);
    setPenyelenggara(item.penyelenggara);
    setSumber(item.sumber_kegiatan);
    setKategori(item.kategori);
    setDeskripsi(item.deskripsi);
    setPosterUrl(item.poster_url || '');
    setTautanEksternal(item.tautan_eksternal || '');
    setStatusForm(item.status);
    setError(null);
    setModalOpen(true);
  };

  const handlePosterUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPoster(true);
    setError(null);
    try {
      const url = await uploadMediaFile(file, 'kegiatan');
      setPosterUrl(url);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploadingPoster(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        judul,
        tanggal_pelaksanaan: tanggal,
        waktu_pelaksanaan: waktu,
        lokasi,
        penyelenggara,
        sumber_kegiatan: sumber,
        kategori,
        deskripsi,
        poster_url: posterUrl || null,
        tautan_eksternal: tautanEksternal || null,
        status: statusForm,
      };
      if (editing) {
        await apiFetch(`/api/kegiatan/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/api/kegiatan', {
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

  const handleToggleStatus = async (item: KegiatanItem, nextStatus: StatusKegiatan) => {
    try {
      await apiFetch(`/api/kegiatan/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus }),
      });
      await onRefresh();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/api/kegiatan/${id}`, { method: 'DELETE' });
    await onRefresh();
  };

  // Multi-photo upload for Riwayat Dokumentasi
  const handleMultiPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!docModalItem) return;
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingDocs(true);
    setDocError(null);
    try {
      const uploadedItems: Array<{ foto_url: string; keterangan: string }> = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const url = await uploadMediaFile(file, 'dokumentasi');
        uploadedItems.push({
          foto_url: url,
          keterangan: docCaption.trim() || `Dokumentasi ${docModalItem.judul}`,
        });
      }
      await apiFetch(`/api/kegiatan/${docModalItem.id}/dokumentasi`, {
        method: 'POST',
        body: JSON.stringify({ items: uploadedItems }),
      });
      setDocCaption('');
      await onRefresh();
      // Refresh active doc modal item
      const refreshed = await apiFetch<KegiatanItem>(`/api/kegiatan/${docModalItem.id}`);
      setDocModalItem(refreshed);
    } catch (err) {
      setDocError((err as Error).message);
    } finally {
      setUploadingDocs(false);
      e.target.value = '';
    }
  };

  const handleDeleteDocPhoto = async (docId: string) => {
    if (!docModalItem) return;
    setDocError(null);
    try {
      await apiFetch(`/api/dokumentasi/${docId}`, { method: 'DELETE' });
      await onRefresh();
      const refreshed = await apiFetch<KegiatanItem>(`/api/kegiatan/${docModalItem.id}`);
      setDocModalItem(refreshed);
    } catch (err) {
      setDocError((err as Error).message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-[#111827]">
            {mode === 'jadwal'
              ? 'Kelola Jadwal Kegiatan'
              : 'Kelola Riwayat & Dokumentasi'}
          </h1>
          <p className="text-sm text-[#6B7280]">
            {mode === 'jadwal'
              ? 'Tambahkan agenda Desa Pagerwesi atau info kegiatan luar, lalu tandai selesai jika sudah terlaksana.'
              : 'Kelola kegiatan yang telah selesai dan unggah beberapa foto dokumentasi per kegiatan.'}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B6B3A] hover:bg-[#08522C] text-white text-sm font-semibold min-h-[44px] cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {mode === 'jadwal' ? 'Tambah Jadwal' : 'Tambah Kegiatan Selesai'}
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari kegiatan..."
          className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#D8DDD0] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0B6B3A]"
        />
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E5E8DF] p-8 text-center text-sm text-[#6B7280]">
          Belum ada data kegiatan pada status ini.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const docCount = item.dokumentasi?.length || 0;
            return (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-[#E5E8DF] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280] mb-1">
                    <span className="font-semibold text-[#0B6B3A]">
                      {item.sumber_kegiatan === 'luar_organisasi'
                        ? 'Info Cabang / Luar'
                        : 'Desa Pagerwesi'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.kategori}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {formatTanggalID(item.tanggal_pelaksanaan)}
                    </span>
                    {mode === 'riwayat' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#111827] tabular-nums">
                          {docCount} Foto Dokumentasi
                        </span>
                      </>
                    )}
                  </div>

                  <h2 className="font-display font-bold text-base sm:text-lg text-[#111827]">
                    {item.judul}
                  </h2>
                  <p className="text-xs text-[#4B5563] mt-1">
                    {item.lokasi} · {item.penyelenggara}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {mode === 'jadwal' ? (
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(item, 'selesai')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#ECF5EF] hover:bg-[#0B6B3A] text-[#0B6B3A] hover:text-white text-xs font-semibold min-h-[38px] transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Tandai Selesai
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setDocModalItem(item);
                          setDocError(null);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B6B3A] hover:bg-[#08522C] text-white text-xs font-semibold min-h-[38px] transition-colors cursor-pointer"
                      >
                        <Camera className="w-4 h-4" />
                        Kelola Foto ({docCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(item, 'akan_datang')}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D8DDD0] hover:bg-[#F3F5EE] text-[#374151] text-xs font-medium min-h-[38px] cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Pindah ke Jadwal
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D8DDD0] hover:bg-[#F3F5EE] text-xs font-medium text-[#111827] min-h-[38px] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label={`Hapus ${item.judul}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-200 hover:bg-red-50 text-xs font-medium text-red-700 min-h-[38px] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-[#E5E8DF] max-w-2xl w-full p-6 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-lg text-[#111827]">
                {editing ? 'Edit Kegiatan' : 'Tambah Kegiatan Baru'}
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
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Judul Kegiatan *
                </label>
                <input
                  type="text"
                  required
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Sumber Kegiatan
                  </label>
                  <select
                    value={sumber}
                    onChange={(e) => setSumber(e.target.value as SumberKegiatan)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm bg-white"
                  >
                    <option value="desa_pagerwesi">Kegiatan Desa Pagerwesi</option>
                    <option value="luar_organisasi">
                      Info Cabang / Desa Lain (Undangan)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Kategori
                  </label>
                  <select
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm bg-white"
                  >
                    {KATEGORI_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Tanggal Pelaksanaan *
                  </label>
                  <input
                    type="date"
                    required
                    value={tanggal}
                    onChange={(e) => setTanggal(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Waktu Pelaksanaan
                  </label>
                  <input
                    type="text"
                    value={waktu}
                    onChange={(e) => setWaktu(e.target.value)}
                    placeholder="08:00 WIB - Selesai"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Lokasi *
                  </label>
                  <input
                    type="text"
                    required
                    value={lokasi}
                    onChange={(e) => setLokasi(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Penyelenggara *
                  </label>
                  <input
                    type="text"
                    required
                    value={penyelenggara}
                    onChange={(e) => setPenyelenggara(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Deskripsi Kegiatan *
                </label>
                <textarea
                  required
                  rows={4}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Unggah Poster Kegiatan (Opsional)
                  </label>
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#D8DDD0] bg-[#FAFBF7] hover:bg-[#F3F5EE] text-xs font-semibold cursor-pointer">
                    <Upload className="w-4 h-4 text-[#0B6B3A]" />
                    {uploadingPoster ? 'Mengunggah...' : 'Pilih Gambar Poster'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePosterUpload}
                      className="hidden"
                    />
                  </label>
                  {posterUrl && (
                    <p className="mt-1 text-[11px] text-[#0B6B3A] truncate">
                      Poster terpasang: {posterUrl}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Status Kegiatan
                  </label>
                  <select
                    value={statusForm}
                    onChange={(e) => setStatusForm(e.target.value as StatusKegiatan)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm bg-white"
                  >
                    <option value="akan_datang">Akan Datang (Jadwal)</option>
                    <option value="selesai">Selesai (Masuk Riwayat)</option>
                  </select>
                </div>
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
                  disabled={saving || uploadingPoster}
                  className="px-5 py-2.5 rounded-lg bg-[#0B6B3A] hover:bg-[#08522C] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Kegiatan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Multi-photo Documentation Manager Modal */}
      {docModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-[#E5E8DF] max-w-3xl w-full p-6 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="font-display font-bold text-lg text-[#111827]">
                  Dokumentasi Foto Kegiatan
                </h2>
                <p className="text-xs text-[#6B7280] mt-0.5">{docModalItem.judul}</p>
              </div>
              <button
                type="button"
                onClick={() => setDocModalItem(null)}
                className="p-2 rounded-lg hover:bg-[#F3F5EE] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {docError && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {docError}
              </div>
            )}

            <div className="p-4 rounded-xl bg-[#FAFBF7] border border-[#E5E8DF] mb-6 space-y-3">
              <p className="text-xs font-semibold text-[#111827]">
                Unggah Beberapa Foto Dokumentasi Sekaligus
              </p>
              <input
                type="text"
                value={docCaption}
                onChange={(e) => setDocCaption(e.target.value)}
                placeholder="Keterangan foto (opsional)"
                className="w-full px-3 py-2 rounded-lg border border-[#D8DDD0] bg-white text-sm"
              />
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B6B3A] hover:bg-[#08522C] text-white text-xs font-semibold cursor-pointer">
                <Upload className="w-4 h-4" />
                {uploadingDocs ? 'Mengunggah foto...' : 'Pilih Foto (Bisa Banyak Sekaligus)'}
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleMultiPhotoUpload}
                  disabled={uploadingDocs}
                  className="hidden"
                />
              </label>
              <p className="text-[11px] text-[#6B7280]">
                Format: JPG, PNG, atau WebP (maks. 5 MB per foto).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {(docModalItem.dokumentasi || []).map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-xl border border-[#E5E8DF] overflow-hidden bg-white flex flex-col"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <SafeImage
                      src={doc.foto_url}
                      alt={doc.keterangan || docModalItem.judul}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3 flex items-center justify-between gap-2">
                    <p className="text-xs text-[#374151] line-clamp-2 flex-1">
                      {doc.keterangan || 'Dokumentasi kegiatan'}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleDeleteDocPhoto(doc.id)}
                      aria-label="Hapus foto ini"
                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {(docModalItem.dokumentasi || []).length === 0 && (
                <p className="col-span-full text-sm text-[#6B7280] text-center py-6">
                  Belum ada foto dokumentasi untuk kegiatan ini.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
