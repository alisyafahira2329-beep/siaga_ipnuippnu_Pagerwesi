import React, { useMemo, useState } from 'react';
import { Download, Printer, Search } from 'lucide-react';
import { LogoIPNU, LogoIPPNU, LogoNU } from '../../components/OrgLogos';
import { downloadCsvFile, formatTanggalID } from '../../lib/format';
import type {
  KegiatanItem,
  PengaturanSitus,
  PengumumanItem,
  SuratMasukItem,
} from '../../types';

interface AdminLaporanSectionProps {
  kegiatan: KegiatanItem[];
  pengumuman: PengumumanItem[];
  surat: SuratMasukItem[];
  pengaturan: PengaturanSitus | null;
}

type ReportKind =
  | 'semua_kegiatan'
  | 'akan_datang'
  | 'selesai'
  | 'pengumuman'
  | 'surat_masuk';

export function AdminLaporanSection({
  kegiatan,
  pengumuman,
  surat,
  pengaturan,
}: AdminLaporanSectionProps) {
  const [jenis, setJenis] = useState<ReportKind>('semua_kegiatan');
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();

    if (jenis === 'pengumuman') {
      return pengumuman
        .filter((p) => {
          if (statusFilter !== 'all' && p.status !== statusFilter) return false;
          if (dateFrom && p.tanggal_publikasi < dateFrom) return false;
          if (dateTo && p.tanggal_publikasi > dateTo) return false;
          if (
            q &&
            !p.judul.toLowerCase().includes(q) &&
            !p.penulis.toLowerCase().includes(q)
          )
            return false;
          return true;
        })
        .map((p) => ({
          id: p.id,
          col1: p.judul,
          col2: formatTanggalID(p.tanggal_publikasi),
          col3: p.penulis,
          col4: p.status === 'published' ? 'Dipublikasikan' : 'Draft',
        }));
    }

    if (jenis === 'surat_masuk') {
      return surat
        .filter((s) => {
          if (statusFilter !== 'all' && s.status !== statusFilter) return false;
          if (dateFrom && s.tanggal_surat < dateFrom) return false;
          if (dateTo && s.tanggal_surat > dateTo) return false;
          if (
            q &&
            !s.perihal.toLowerCase().includes(q) &&
            !s.asal_organisasi.toLowerCase().includes(q)
          )
            return false;
          return true;
        })
        .map((s) => ({
          id: s.id,
          col1: s.perihal,
          col2: formatTanggalID(s.tanggal_surat),
          col3: `${s.asal_organisasi} (${s.nama_pengirim})`,
          col4: s.status.toUpperCase(),
        }));
    }

    return kegiatan
      .filter((k) => {
        if (jenis === 'akan_datang' && k.status !== 'akan_datang') return false;
        if (jenis === 'selesai' && k.status !== 'selesai') return false;
        if (statusFilter !== 'all' && k.status !== statusFilter) return false;
        if (dateFrom && k.tanggal_pelaksanaan < dateFrom) return false;
        if (dateTo && k.tanggal_pelaksanaan > dateTo) return false;
        if (
          q &&
          !k.judul.toLowerCase().includes(q) &&
          !k.lokasi.toLowerCase().includes(q) &&
          !k.penyelenggara.toLowerCase().includes(q)
        )
          return false;
        return true;
      })
      .map((k) => ({
        id: k.id,
        col1: k.judul,
        col2: formatTanggalID(k.tanggal_pelaksanaan),
        col3: `${k.lokasi} · ${k.penyelenggara}`,
        col4: k.status === 'selesai' ? 'Selesai' : 'Akan Datang',
      }));
  }, [jenis, kegiatan, pengumuman, surat, search, dateFrom, dateTo, statusFilter]);

  const headers = useMemo(() => {
    if (jenis === 'pengumuman') {
      return ['Judul Pengumuman', 'Tanggal Publikasi', 'Penulis', 'Status'];
    }
    if (jenis === 'surat_masuk') {
      return ['Perihal Surat', 'Tanggal Surat', 'Asal & Pengirim', 'Status'];
    }
    return ['Nama Kegiatan', 'Tanggal Pelaksanaan', 'Lokasi & Penyelenggara', 'Status'];
  }, [jenis]);

  const handleExportExcelCsv = () => {
    downloadCsvFile(
      `laporan-siaga-pagerwesi-${jenis}.csv`,
      ['No', ...headers],
      rows.map((r, idx) => [idx + 1, r.col1, r.col2, r.col3, r.col4])
    );
  };

  return (
    <div className="space-y-5 print-container">
      {/* Screen Controls */}
      <div className="no-print space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-2xl text-[#111827]">
              Laporan Organisasi
            </h1>
            <p className="text-sm text-[#6B7280]">
              Filter data kegiatan, riwayat, pengumuman, atau surat masuk, lalu cetak PDF atau ekspor ke Excel (.csv).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportExcelCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D8DDD0] bg-white hover:bg-[#F3F5EE] text-sm font-semibold text-[#111827] min-h-[42px] cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#0B6B3A]" />
              Ekspor Excel (.csv)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B6B3A] hover:bg-[#08522C] text-white text-sm font-semibold min-h-[42px] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Cetak / Simpan PDF
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-[#E5E8DF] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">
              Jenis Laporan
            </label>
            <select
              value={jenis}
              onChange={(e) => {
                setJenis(e.target.value as ReportKind);
                setStatusFilter('all');
              }}
              className="w-full px-3 py-2 rounded-lg border border-[#D8DDD0] text-sm bg-white"
            >
              <option value="semua_kegiatan">Semua Kegiatan</option>
              <option value="akan_datang">Kegiatan Akan Datang</option>
              <option value="selesai">Riwayat Kegiatan Selesai</option>
              <option value="pengumuman">Daftar Pengumuman</option>
              <option value="surat_masuk">Surat Masuk / Undangan</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">
              Dari Tanggal
            </label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#D8DDD0] text-sm"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">
              Sampai Tanggal
            </label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#D8DDD0] text-sm"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">
              Filter Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#D8DDD0] text-sm bg-white"
            >
              <option value="all">Semua Status</option>
              {jenis === 'pengumuman' ? (
                <>
                  <option value="published">Dipublikasikan</option>
                  <option value="draft">Draft</option>
                </>
              ) : jenis === 'surat_masuk' ? (
                <>
                  <option value="baru">Baru</option>
                  <option value="ditindaklanjuti">Ditindaklanjuti</option>
                  <option value="selesai">Selesai</option>
                </>
              ) : (
                <>
                  <option value="akan_datang">Akan Datang</option>
                  <option value="selesai">Selesai</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">
              Pencarian
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari data..."
                className="w-full pl-8 pr-3 py-2 rounded-lg border border-[#D8DDD0] text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Printable Report Sheet */}
      <div className="bg-white rounded-xl border border-[#E5E8DF] p-6 print:border-0 print:p-0">
        {/* Official Letterhead for Print */}
        <div className="hidden print:flex items-center justify-between pb-4 mb-5 border-b-2 border-[#0B6B3A]">
          <div className="flex items-center gap-3">
            <LogoNU className="w-12 h-12" />
            <LogoIPNU className="w-12 h-12" />
            <LogoIPPNU className="w-12 h-12" />
          </div>
          <div className="text-right">
            <p className="font-display font-bold text-base text-[#111827]">
              PIMPINAN RANTING IPNU-IPPNU DESA PAGERWESI
            </p>
            <p className="text-xs text-[#4B5563]">
              {pengaturan?.alamat_sekretariat || 'Gedung Ranting NU Desa Pagerwesi'}
            </p>
          </div>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display font-bold text-base text-[#111827]">
            Rekap Data ({rows.length} baris)
          </h2>
          <p className="text-xs text-[#6B7280] tabular-nums">
            Dicetak: {formatTanggalID(new Date().toISOString().slice(0, 10))}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#D8DDD0] bg-[#FAFBF7]">
                <th className="py-2.5 px-3 font-semibold text-xs text-[#374151] w-12">
                  No
                </th>
                {headers.map((h) => (
                  <th
                    key={h}
                    className="py-2.5 px-3 font-semibold text-xs text-[#374151]"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E8DF]">
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 text-center text-sm text-[#6B7280]"
                  >
                    Tidak ada data yang cocok dengan filter laporan.
                  </td>
                </tr>
              ) : (
                rows.map((r, i) => (
                  <tr key={r.id} className="hover:bg-[#FAFBF7]">
                    <td className="py-2.5 px-3 tabular-nums text-[#6B7280]">
                      {i + 1}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-[#111827]">
                      {r.col1}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums text-[#374151] whitespace-nowrap">
                      {r.col2}
                    </td>
                    <td className="py-2.5 px-3 text-[#374151]">{r.col3}</td>
                    <td className="py-2.5 px-3 font-semibold text-xs text-[#0B6B3A] whitespace-nowrap">
                      {r.col4}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Official Signature Block on Print */}
        <div className="hidden print:grid grid-cols-2 gap-12 mt-12 pt-6 text-center text-xs text-[#111827]">
          <div>
            <p>Mengetahui,</p>
            <p className="font-semibold">Ketua PR IPNU Desa Pagerwesi</p>
            <p className="mt-14 font-bold underline">
              {pengaturan?.ketua_ipnu || 'Ahmad Fauzi'}
            </p>
          </div>
          <div>
            <p>Desa Pagerwesi, {formatTanggalID(new Date().toISOString().slice(0, 10))}</p>
            <p className="font-semibold">Ketua PR IPPNU Desa Pagerwesi</p>
            <p className="mt-14 font-bold underline">
              {pengaturan?.ketua_ippnu || 'Siti Nur Halimah'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
