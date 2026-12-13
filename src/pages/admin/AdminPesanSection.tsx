import React, { useState } from 'react';
import { Check, MessageCircle, Trash2 } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { buildWhatsAppReplyUrl, formatDateTimeID } from '../../lib/format';
import type { PesanMasukItem } from '../../types';

interface AdminPesanSectionProps {
  items: PesanMasukItem[];
  onRefresh: () => Promise<void>;
}

export function AdminPesanSection({ items, onRefresh }: AdminPesanSectionProps) {
  const [selected, setSelected] = useState<PesanMasukItem | null>(null);

  const toggleRead = async (item: PesanMasukItem) => {
    await apiFetch(`/api/pesan/${item.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ sudah_dibaca: !item.sudah_dibaca }),
    });
    await onRefresh();
  };

  const handleOpenDetail = async (item: PesanMasukItem) => {
    setSelected(item);
    if (!item.sudah_dibaca) {
      await apiFetch(`/api/pesan/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ sudah_dibaca: true }),
      });
      await onRefresh();
    }
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/api/pesan/${id}`, { method: 'DELETE' });
    if (selected?.id === id) setSelected(null);
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display font-bold text-2xl text-[#111827]">
          Pesan Masuk Pengunjung
        </h1>
        <p className="text-sm text-[#6B7280]">
          Daftar pesan umum yang dikirim melalui halaman Kontak. Anda dapat menandai sudah dibaca atau langsung membalas melalui WhatsApp.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E5E8DF] p-8 text-center text-sm text-[#6B7280]">
          Belum ada pesan masuk.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 bg-white rounded-xl border border-[#E5E8DF] divide-y divide-[#E5E8DF]">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleOpenDetail(item)}
                className={`w-full text-left p-4 transition-colors cursor-pointer ${
                  selected?.id === item.id ? 'bg-[#ECF5EF]' : 'hover:bg-[#FAFBF7]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-sm text-[#111827] truncate">
                    {item.nama_pengirim}
                  </p>
                  <span
                    className={`text-[11px] font-semibold ${
                      item.sudah_dibaca ? 'text-[#6B7280]' : 'text-[#0B6B3A]'
                    }`}
                  >
                    {item.sudah_dibaca ? 'Sudah Dibaca' : 'Baru'}
                  </span>
                </div>
                <p className="text-xs font-medium text-[#374151] mt-0.5 truncate">
                  {item.subjek}
                </p>
                <p className="text-[11px] text-[#6B7280] mt-1 tabular-nums">
                  {formatDateTimeID(item.tanggal_kirim)}
                </p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7 bg-white rounded-xl border border-[#E5E8DF] p-6">
            {selected ? (
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E5E8DF]">
                  <div>
                    <h2 className="font-display font-bold text-lg text-[#111827]">
                      {selected.subjek}
                    </h2>
                    <p className="text-sm text-[#374151] mt-1">
                      Dari: <span className="font-semibold">{selected.nama_pengirim}</span>
                      {selected.asal_organisasi ? ` (${selected.asal_organisasi})` : ''}
                    </p>
                    <p className="text-xs text-[#6B7280] mt-1 tabular-nums">
                      Kontak/WA: {selected.nomor_wa} · {formatDateTimeID(selected.tanggal_kirim)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleRead(selected)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#D8DDD0] text-xs font-medium cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {selected.sudah_dibaca ? 'Tandai Belum Dibaca' : 'Tandai Dibaca'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(selected.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Hapus
                    </button>
                  </div>
                </div>

                <p className="mt-5 text-[15px] text-[#111827] leading-relaxed whitespace-pre-line">
                  {selected.isi}
                </p>

                {buildWhatsAppReplyUrl(
                  selected.nomor_wa,
                  selected.nama_pengirim,
                  selected.subjek
                ) && (
                  <div className="mt-6 pt-4 border-t border-[#E5E8DF]">
                    <a
                      href={
                        buildWhatsAppReplyUrl(
                          selected.nomor_wa,
                          selected.nama_pengirim,
                          selected.subjek
                        )!
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B6B3A] hover:bg-[#08522C] text-white text-sm font-semibold transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Balas via WhatsApp
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-[#6B7280] py-12 text-center">
                Pilih salah satu pesan di sebelah kiri untuk membaca isi lengkap dan membalas melalui WhatsApp.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
