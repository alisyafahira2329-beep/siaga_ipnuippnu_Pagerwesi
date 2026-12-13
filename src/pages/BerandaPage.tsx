import React from 'react';
import { ArrowRight, Calendar, CheckCircle2, MapPin, Megaphone, Share2 } from 'lucide-react';
import { LogoIPNU, LogoIPPNU, LogoNU } from '../components/OrgLogos';
import { SafeImage } from '../components/SafeImage';
import { buildWhatsAppShareUrl, formatTanggalID } from '../lib/format';
import type { PublicBootstrap } from '../types';

interface BerandaPageProps {
  data: PublicBootstrap | null;
  loading: boolean;
  onNavigate: (path: string) => void;
}

export function BerandaPage({ data, loading, onNavigate }: BerandaPageProps) {
  const pengaturan = data?.pengaturan;
  const misiLines = (pengaturan?.misi || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <div className="pb-8">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-12 flex flex-col justify-center">
            <p className="text-sm md:text-[15px] font-semibold text-[#0B6B3A] mb-3">
              {pengaturan?.nama_organisasi || 'Pimpinan Ranting IPNU-IPPNU Desa Pagerwesi'}
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-[1.15] tracking-tight text-[#111827] text-balance">
              SIAGA IPNU-IPPNU Desa Pagerwesi
            </h1>
            <p className="mt-4 text-base sm:text-[17px] text-[#4B5563] leading-relaxed max-w-2xl">
              {pengaturan?.deskripsi_singkat ||
                'Ikatan Pelajar Nahdlatul Ulama (IPNU) dan Ikatan Pelajar Putri Nahdlatul Ulama (IPPNU) Desa Pagerwesi hadir sebagai wadah pengkaderan pelajar, santri, dan pemuda Ahlussunnah wal Jamaah di Desa Pagerwesi.'}
            </p>

            {/* Primary & Secondary Hero Buttons matching Screenshot 1 */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/jadwal')}
                className="px-5 py-3 rounded-lg bg-[#0B6B3A] hover:bg-[#08522C] text-white font-semibold text-sm sm:text-[15px] min-h-[44px] transition-colors cursor-pointer"
              >
                Lihat Jadwal Kegiatan
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/riwayat')}
                className="px-5 py-3 rounded-lg bg-white hover:bg-[#F3F5EE] text-[#111827] font-semibold text-sm sm:text-[15px] border border-[#D8DDD0] min-h-[44px] transition-colors cursor-pointer"
              >
                Riwayat & Dokumentasi
              </button>
            </div>

            {/* Official NU, IPNU, IPPNU Identity Strip */}
            <div className="mt-8 pt-6 border-t border-[#E5E8DF] flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-3">
                <LogoNU className="w-11 h-11 shrink-0" />
                <LogoIPNU className="w-11 h-11 shrink-0" />
                <LogoIPPNU className="w-11 h-11 shrink-0" />
              </div>
              <div className="text-xs sm:text-sm text-[#4B5563]">
                <p className="font-semibold text-[#111827]">
                  Nahdlatul Ulama · IPNU · IPPNU
                </p>
                <p>
                  Ketua IPNU: {pengaturan?.ketua_ipnu || 'Ahmad Fauzi'} · Ketua IPPNU:{' '}
                  {pengaturan?.ketua_ippnu || 'Siti Nur Halimah'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visi & Misi Cards (matching Screenshot 1) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-[#E5E8DF] p-6 sm:p-8">
            <p className="text-xs sm:text-sm font-semibold text-[#0B6B3A]">
              01. Visi Organisasi
            </p>
            <h2 className="mt-2 font-display font-bold text-xl sm:text-2xl text-[#111827]">
              Arah Perjuangan Kader Desa Pagerwesi
            </h2>
            <p className="mt-3 text-[15px] text-[#374151] leading-relaxed">
              {pengaturan?.visi ||
                'Terwujudnya pelajar dan pelajar putri Desa Pagerwesi yang berilmu, berakhlak mulia, berwawasan kebangsaan, dan siap mengabdi bagi agama serta masyarakat.'}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E8DF] p-6 sm:p-8">
            <p className="text-xs sm:text-sm font-semibold text-[#0B6B3A]">
              02. Misi Organisasi
            </p>
            <h2 className="mt-2 font-display font-bold text-xl sm:text-2xl text-[#111827]">
              Langkah Strategis
            </h2>
            <ul className="mt-3 space-y-2 text-[15px] text-[#374151] leading-relaxed">
              {misiLines.length > 0 ? (
                misiLines.map((line, i) => <li key={i}>{line}</li>)
              ) : (
                <>
                  <li>1. Menyelenggarakan pengkaderan pelajar di Desa Pagerwesi secara terstruktur.</li>
                  <li>2. Mengembangkan minat, bakat, literasi, dan kepedulian sosial kader.</li>
                  <li>3. Mempererat ukhuwah Islamiyah dan sinergi dengan Banom NU Desa Pagerwesi.</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </section>

      {/* Ringkasan Informasi Organisasi */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/jadwal')}
            className="bg-white hover:border-[#0B6B3A]/50 rounded-xl border border-[#E5E8DF] p-5 text-left transition-colors cursor-pointer"
          >
            <p className="text-xs font-medium text-[#6B7280]">Agenda Terdekat</p>
            <div className="mt-1.5 flex items-baseline justify-between">
              <span className="font-display font-bold text-2xl text-[#111827] tabular-nums">
                {loading ? '—' : data?.stats.akanDatang ?? 0}
              </span>
              <span className="text-xs font-semibold text-[#0B6B3A] inline-flex items-center gap-1">
                Lihat Jadwal <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/pengumuman')}
            className="bg-white hover:border-[#0B6B3A]/50 rounded-xl border border-[#E5E8DF] p-5 text-left transition-colors cursor-pointer"
          >
            <p className="text-xs font-medium text-[#6B7280]">Pengumuman Aktif</p>
            <div className="mt-1.5 flex items-baseline justify-between">
              <span className="font-display font-bold text-2xl text-[#111827] tabular-nums">
                {loading ? '—' : data?.stats.pengumuman ?? 0}
              </span>
              <span className="text-xs font-semibold text-[#0B6B3A] inline-flex items-center gap-1">
                Baca Info <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/riwayat')}
            className="bg-white hover:border-[#0B6B3A]/50 rounded-xl border border-[#E5E8DF] p-5 text-left transition-colors cursor-pointer"
          >
            <p className="text-xs font-medium text-[#6B7280]">Kegiatan Terlaksana</p>
            <div className="mt-1.5 flex items-baseline justify-between">
              <span className="font-display font-bold text-2xl text-[#111827] tabular-nums">
                {loading ? '—' : data?.stats.selesai ?? 0}
              </span>
              <span className="text-xs font-semibold text-[#0B6B3A] inline-flex items-center gap-1">
                Lihat Dokumentasi <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Jadwal Kegiatan Terdekat */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-semibold text-[#0B6B3A]">Agenda Mendatang</p>
            <h2 className="font-display font-bold text-2xl text-[#111827] mt-1">
              Jadwal Kegiatan Terdekat
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/jadwal')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B6B3A] hover:underline cursor-pointer self-start sm:self-auto"
          >
            Semua Jadwal Kegiatan <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2].map((n) => (
              <div key={n} className="h-44 rounded-2xl bg-white border border-[#E5E8DF] animate-pulse" />
            ))}
          </div>
        ) : data && data.upcomingKegiatan.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {data.upcomingKegiatan.map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-[#E5E8DF] p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280] mb-2">
                    <span className="font-semibold text-[#0B6B3A]">
                      {item.sumber_kegiatan === 'luar_organisasi'
                        ? 'Info Cabang / Luar'
                        : 'Desa Pagerwesi'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.kategori}</span>
                  </div>

                  <h3 className="font-display font-bold text-lg text-[#111827] leading-snug">
                    <button
                      type="button"
                      onClick={() => onNavigate(`/kegiatan/${item.id}`)}
                      className="text-left hover:text-[#0B6B3A] transition-colors cursor-pointer"
                    >
                      {item.judul}
                    </button>
                  </h3>

                  <div className="mt-3 space-y-1.5 text-sm text-[#4B5563]">
                    <p className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#0B6B3A] shrink-0" aria-hidden="true" />
                      <span className="tabular-nums">
                        {formatTanggalID(item.tanggal_pelaksanaan)} · {item.waktu_pelaksanaan}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#0B6B3A] shrink-0" aria-hidden="true" />
                      <span>{item.lokasi}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E5E8DF] flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/kegiatan/${item.id}`)}
                    className="text-sm font-semibold text-[#111827] hover:text-[#0B6B3A] min-h-[40px] px-2 cursor-pointer"
                  >
                    Detail Kegiatan
                  </button>
                  <a
                    href={buildWhatsAppShareUrl(item)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#ECF5EF] hover:bg-[#0B6B3A] text-[#0B6B3A] hover:text-white text-xs sm:text-sm font-semibold min-h-[40px] transition-colors"
                  >
                    <Share2 className="w-4 h-4" aria-hidden="true" />
                    Bagikan WhatsApp
                  </a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#E5E8DF] p-8 text-center text-sm text-[#4B5563]">
            Belum ada jadwal kegiatan terdekat yang tercatat.
          </div>
        )}
      </section>

      {/* Pengumuman Terbaru + Kegiatan Terlaksana */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Pengumuman Terbaru */}
        <div className="lg:col-span-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-xl text-[#111827] flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#0B6B3A]" aria-hidden="true" />
              Pengumuman Terbaru
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('/pengumuman')}
              className="text-sm font-semibold text-[#0B6B3A] hover:underline cursor-pointer"
            >
              Lihat Semua
            </button>
          </div>
          <div className="bg-white rounded-2xl border border-[#E5E8DF] divide-y divide-[#E5E8DF]">
            {data && data.latestPengumuman.length > 0 ? (
              data.latestPengumuman.map((peng) => (
                <div key={peng.id} className="p-5">
                  <p className="text-xs text-[#6B7280] tabular-nums">
                    {formatTanggalID(peng.tanggal_publikasi)} · {peng.penulis}
                  </p>
                  <h3 className="mt-1 font-display font-bold text-base text-[#111827]">
                    <button
                      type="button"
                      onClick={() => onNavigate('/pengumuman')}
                      className="text-left hover:text-[#0B6B3A] transition-colors cursor-pointer"
                    >
                      {peng.judul}
                    </button>
                  </h3>
                  <p className="mt-1.5 text-sm text-[#4B5563] line-clamp-2">{peng.isi}</p>
                </div>
              ))
            ) : (
              <div className="p-6 text-sm text-[#6B7280]">Belum ada pengumuman terbaru.</div>
            )}
          </div>
        </div>

        {/* Kegiatan Terlaksana & Dokumentasi */}
        <div className="lg:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-xl text-[#111827] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#0B6B3A]" aria-hidden="true" />
              Kegiatan Sudah Terlaksana
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('/riwayat')}
              className="text-sm font-semibold text-[#0B6B3A] hover:underline cursor-pointer"
            >
              Semua Riwayat
            </button>
          </div>

          <div className="space-y-4">
            {data && data.recentHistory.length > 0 ? (
              data.recentHistory.map((item) => {
                const cover =
                  item.dokumentasi?.[0]?.foto_url || item.poster_url || null;
                const photoCount = item.dokumentasi?.length || 0;
                return (
                  <article
                    key={item.id}
                    onClick={() => onNavigate(`/riwayat/${item.id}`)}
                    className="bg-white hover:border-[#0B6B3A]/50 rounded-2xl border border-[#E5E8DF] p-4 sm:p-5 flex flex-col sm:flex-row gap-4 transition-colors cursor-pointer"
                  >
                    <div className="w-full sm:w-40 h-40 sm:h-28 rounded-xl overflow-hidden shrink-0 border border-[#E5E8DF]">
                      <SafeImage
                        src={cover}
                        alt={item.judul}
                        className="w-full h-full object-cover"
                        fallbackTitle={item.judul}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
                        <span className="font-semibold text-[#0B6B3A]">Selesai</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {formatTanggalID(item.tanggal_pelaksanaan)}
                        </span>
                        {photoCount > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{photoCount} foto dokumentasi</span>
                          </>
                        )}
                      </div>
                      <h3 className="mt-1 font-display font-bold text-base sm:text-lg text-[#111827]">
                        {item.judul}
                      </h3>
                      <p className="mt-1 text-sm text-[#4B5563] line-clamp-2">
                        {item.deskripsi}
                      </p>
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="bg-white rounded-2xl border border-[#E5E8DF] p-6 text-sm text-[#6B7280]">
                Belum ada riwayat kegiatan terlaksana.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}