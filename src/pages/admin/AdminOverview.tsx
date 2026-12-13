import React from 'react';
import {
  Calendar,
  CheckCircle2,
  FileText,
  History,
  Mail,
  Megaphone,
  MessageSquare,
} from 'lucide-react';
import { formatTanggalID } from '../../lib/format';
import type { DashboardData } from '../../types';
import type { AdminTab } from './AdminPortal';

interface AdminOverviewProps {
  data: DashboardData | null;
  loading: boolean;
  onSelectTab: (tab: AdminTab) => void;
}

export function AdminOverview({ data, loading, onSelectTab }: AdminOverviewProps) {
  if (loading || !data) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="h-28 rounded-xl bg-white border border-[#E5E8DF] animate-pulse" />
        ))}
      </div>
    );
  }

  const cards: Array<{
    label: string;
    value: number;
    sub: string;
    icon: React.ReactNode;
    tab: AdminTab;
  }> = [
    {
      label: 'Total Kegiatan',
      value: data.stats.totalKegiatan,
      sub: 'Seluruh agenda tersimpan',
      icon: <Calendar className="w-5 h-5 text-[#0B6B3A]" />,
      tab: 'jadwal',
    },
    {
      label: 'Kegiatan Akan Datang',
      value: data.stats.akanDatang,
      sub: 'Tampil di Jadwal Kegiatan',
      icon: <Calendar className="w-5 h-5 text-[#0B6B3A]" />,
      tab: 'jadwal',
    },
    {
      label: 'Kegiatan Sudah Selesai',
      value: data.stats.selesai,
      sub: 'Tersimpan di Riwayat & Galeri',
      icon: <History className="w-5 h-5 text-[#0B6B3A]" />,
      tab: 'riwayat',
    },
    {
      label: 'Total Pengumuman',
      value: data.stats.totalPengumuman,
      sub: `${data.stats.pengumumanPublished} dipublikasikan`,
      icon: <Megaphone className="w-5 h-5 text-[#0B6B3A]" />,
      tab: 'pengumuman',
    },
    {
      label: 'Total Pesan Masuk',
      value: data.stats.totalPesan,
      sub: `${data.stats.pesanBelumDibaca} belum dibaca`,
      icon: <MessageSquare className="w-5 h-5 text-[#0B6B3A]" />,
      tab: 'pesan',
    },
    {
      label: 'Total Surat Undangan',
      value: data.stats.totalSurat,
      sub: `${data.stats.suratBaru} status baru`,
      icon: <Mail className="w-5 h-5 text-[#0B6B3A]" />,
      tab: 'surat',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="font-display font-bold text-2xl text-[#111827]">
            Dashboard Pengurus Desa Pagerwesi
          </h1>
          <p className="text-sm text-[#6B7280]">
            Ringkasan agenda, dokumentasi, pengumuman, pesan kontak, dan surat masuk.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelectTab('laporan')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#ECF5EF] text-[#0B6B3A] hover:bg-[#0B6B3A] hover:text-white text-sm font-semibold transition-colors cursor-pointer self-start"
        >
          <FileText className="w-4 h-4" />
          Buka Laporan
        </button>
      </div>

      {/* 6 KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => onSelectTab(card.tab)}
            className="bg-white hover:border-[#0B6B3A]/50 rounded-xl border border-[#E5E8DF] p-5 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#6B7280]">{card.label}</p>
              {card.icon}
            </div>
            <p className="mt-2 font-display font-extrabold text-3xl text-[#111827] tabular-nums">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-[#4B5563]">{card.sub}</p>
          </button>
        ))}
      </div>

      {/* Recent Activities & Inbox Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E5E8DF] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-base text-[#111827]">
              Kegiatan Terbaru
            </h2>
            <button
              type="button"
              onClick={() => onSelectTab('jadwal')}
              className="text-xs font-semibold text-[#0B6B3A] hover:underline cursor-pointer"
            >
              Kelola Kegiatan
            </button>
          </div>
          <div className="divide-y divide-[#E5E8DF]">
            {data.recentKegiatan.map((k) => (
              <div key={k.id} className="py-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#111827] truncate">
                    {k.judul}
                  </p>
                  <p className="text-xs text-[#6B7280] mt-0.5 tabular-nums">
                    {formatTanggalID(k.tanggal_pelaksanaan)} · {k.lokasi}
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold shrink-0 inline-flex items-center gap-1 ${
                    k.status === 'selesai' ? 'text-[#0B6B3A]' : 'text-[#B45309]'
                  }`}
                >
                  {k.status === 'selesai' && <CheckCircle2 className="w-3.5 h-3.5" />}
                  {k.status === 'selesai' ? 'Selesai' : 'Akan Datang'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-xl border border-[#E5E8DF] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-base text-[#111827]">
              Pesan & Undangan Terbaru
            </h2>
            <button
              type="button"
              onClick={() => onSelectTab('pesan')}
              className="text-xs font-semibold text-[#0B6B3A] hover:underline cursor-pointer"
            >
              Lihat Pesan
            </button>
          </div>
          <div className="divide-y divide-[#E5E8DF]">
            {data.recentPesan.slice(0, 3).map((m) => (
              <div key={m.id} className="py-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#111827] truncate">
                    {m.nama_pengirim}
                  </p>
                  <span className="text-[11px] font-medium text-[#6B7280]">
                    {m.sudah_dibaca ? 'Dibaca' : 'Baru'}
                  </span>
                </div>
                <p className="text-xs text-[#4B5563] truncate mt-0.5">{m.subjek}</p>
              </div>
            ))}
            {data.recentSurat.slice(0, 2).map((s) => (
              <div key={s.id} className="py-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#111827] truncate">
                    Surat: {s.asal_organisasi}
                  </p>
                  <span className="text-[11px] font-semibold text-[#0B6B3A]">
                    {s.status}
                  </span>
                </div>
                <p className="text-xs text-[#4B5563] truncate mt-0.5">{s.perihal}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
