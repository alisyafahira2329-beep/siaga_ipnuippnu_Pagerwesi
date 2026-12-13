import React, { useState } from 'react';
import { Edit3, Plus, Trash2, Upload, X } from 'lucide-react';
import { apiFetch, uploadMediaFile } from '../../lib/api';
import { formatTanggalID } from '../../lib/format';
import type { PengumumanItem, StatusPengumuman } from '../../types';

interface AdminPengumumanSectionProps {
  items: PengumumanItem[];
  onRefresh: () => Promise<void>;
}

export function AdminPengumumanSection({
  items,
  onRefresh,
}: AdminPengumumanSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PengumumanItem | null>(null);
  const [judul, setJudul] = useState('');
  const [isi, setIsi] = useState('');
  const [tanggal, setTanggal] = useState('');
  const [penulis, setPenulis] = useState('Pengurus PR IPNU-IPPNU Desa Pagerwesi');
  const [status, setStatus] = useState<StatusPengumuman>('published');
  const [gambarUrl, setGambarUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setJudul('');
    setIsi('');
    setTanggal(new Date().toISOString().slice(0, 10));
    setPenulis('Pengurus PR IPNU-IPPNU Desa Pagerwesi');
    setStatus('published');
    setGambarUrl('');
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (item: PengumumanItem) => {
    setEditing(item);
    setJudul(item.judul);
    setIsi(item.isi);
    setTanggal(item.tanggal_publikasi.slice(0, 10));
    setPenulis(item.penulis);
    setStatus(item.status);
    setGambarUrl(item.gambar_url || '');
    setError(null);
    setModalOpen(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadMediaFile(file, 'pengumuman');
      setGambarUrl(url);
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
        judul,
        isi,
        tanggal_publikasi: tanggal,
        penulis,
        status,
        gambar_url: gambarUrl || null,
      };
      if (editing) {
        await apiFetch(`/api/pengumuman/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/api/pengumuman', {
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

  const handleToggleStatus = async (item: PengumumanItem) => {
    const next: StatusPengumuman = item.status === 'published' ? 'draft' : 'published';
    await apiFetch(`/api/pengumuman/${item.id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: next }),
    });
    await onRefresh();
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/api/pengumuman/${id}`, { method: 'DELETE' });
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-[#111827]">
            Kelola Pengumuman
          </h1>
          <p className="text-sm text-[#6B7280]">
            Buat pengumuman baru, simpan sebagai draft, atau publikasikan ke halaman publik.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B6B3A] hover:bg-[#08522C] text-white text-sm font-semibold min-h-[44px] cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          Tambah Pengumuman
        </button>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl border border-[#E5E8DF] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs text-[#6B7280] mb-1">
                <span
                  className={`font-semibold ${
                    item.status === 'published' ? 'text-[#0B6B3A]' : 'text-[#B45309]'
                  }`}
                >
                  {item.status === 'published' ? 'Dipublikasikan' : 'Draft'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {formatTanggalID(item.tanggal_publikasi)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{item.penulis}</span>
              </div>
              <h2 className="font-display font-bold text-base text-[#111827]">
                {item.judul}
              </h2>
              <p className="text-sm text-[#4B5563] line-clamp-2 mt-1">{item.isi}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleToggleStatus(item)}
                className="px-3 py-2 rounded-lg bg-[#ECF5EF] text-[#0B6B3A] hover:bg-[#0B6B3A] hover:text-white text-xs font-semibold min-h-[38px] cursor-pointer transition-colors"
              >
                {item.status === 'published' ? 'Jadikan Draft' : 'Publikasikan'}
              </button>
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#D8DDD0] hover:bg-[#F3F5EE] text-xs font-medium cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-red-200 hover:bg-red-50 text-xs font-medium text-red-700 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-[#E5E8DF] max-w-xl w-full p-6 my-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-lg text-[#111827]">
                {editing ? 'Edit Pengumuman' : 'Tambah Pengumuman'}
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
                  Judul Pengumuman *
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
                    Tanggal Publikasi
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
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as StatusPengumuman)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm bg-white"
                  >
                    <option value="published">Publikasikan</option>
                    <option value="draft">Simpan sebagai Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Penulis / Bagian
                </label>
                <input
                  type="text"
                  value={penulis}
                  onChange={(e) => setPenulis(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Isi Pengumuman *
                </label>
                <textarea
                  required
                  rows={5}
                  value={isi}
                  onChange={(e) => setIsi(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Poster / Gambar Pengumuman (Opsional)
                </label>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#D8DDD0] bg-[#FAFBF7] text-xs font-semibold cursor-pointer">
                  <Upload className="w-4 h-4 text-[#0B6B3A]" />
                  {uploading ? 'Mengunggah...' : 'Pilih Gambar'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleUpload}
                    className="hidden"
                  />
                </label>
                {gambarUrl && (
                  <p className="mt-1 text-[11px] text-[#0B6B3A] truncate">{gambarUrl}</p>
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
                  {saving ? 'Menyimpan...' : 'Simpan Pengumuman'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
