import React, { useMemo, useState } from 'react';
import { Calendar, Clock, MapPin, Search, Share2, Users } from 'lucide-react';
import { Lightbox } from '../components/Lightbox';
import { SafeImage } from '../components/SafeImage';
import { buildWhatsAppShareUrl, formatTanggalID } from '../lib/format';
import type { KegiatanItem } from '../types';

interface JadwalPageProps {
  kegiatan: KegiatanItem[];
  loading: boolean;
  onNavigate: (path: string) => void;
}

export function JadwalPage({ kegiatan, loading, onNavigate }: JadwalPageProps) {
  const [search, setSearch] = useState('');
  const [sumberFilter, setSumberFilter] = useState<'all' | 'desa_pagerwesi' | 'luar_organisasi'>('all');
  const [kategoriFilter, setKategoriFilter] = useState('all');
  const [posterUrl, setPosterUrl] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    kegiatan.forEach((k) => {
      if (k.kategori) set.add(k.kategori);
    });
    return Array.from(set);
  }, [kegiatan]);

  const filtered = useMemo(() => {
    return kegiatan.filter((item) => {
      if (sumberFilter !== 'all' && item.sumber_kegiatan !== sumberFilter) return false;
      if (kategoriFilter !== 'all' && item.kategori !== kategoriFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          item.judul.toLowerCase().includes(q) ||
          item.lokasi.toLowerCase().includes(q) ||
          item.penyelenggara.toLowerCase().includes(q) ||
          item.deskripsi.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [kegiatan, sumberFilter, kategoriFilter, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <div className="mb-7">
        <p className="text-xs sm:text-sm font-semibold text-[#0B6B3A]">
          Agenda Mendatang · PR IPNU-IPPNU Desa Pagerwesi
        </p>
        <h1 className="mt-1 font-display font-extrabold text-3xl sm:text-4xl text-[#111827]">
          Jadwal Kegiatan
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#4B5563] max-w-3xl">
          Daftar agenda resmi Pimpinan Ranting IPNU-IPPNU Desa Pagerwesi serta informasi undangan kegiatan cabang atau desa lain yang dapat diikuti oleh kader.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-[#E5E8DF] p-4 sm:p-5 mb-7 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama kegiatan, lokasi, atau penyelenggara..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#D8DDD0] bg-[#FAFBF7] text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#0B6B3A]"
            />
          </div>

          <select
            value={kategoriFilter}
            onChange={(e) => setKategoriFilter(e.target.value)}
            aria-label="Filter kategori kegiatan"
            className="px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] bg-[#FAFBF7] text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#0B6B3A] min-h-[44px]"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Interactive Sumber Segmented Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#6B7280] mr-1">Sumber Agenda:</span>
          {[
            { id: 'all', label: 'Semua Agenda' },
            { id: 'desa_pagerwesi', label: 'Kegiatan Desa Pagerwesi' },
            { id: 'luar_organisasi', label: 'Info Cabang / Desa Lain' },
          ].map((tab) => {
            const active = sumberFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() =>
                  setSumberFilter(tab.id as 'all' | 'desa_pagerwesi' | 'luar_organisasi')
                }
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium min-h-[40px] whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B6B3A] text-white'
                    : 'bg-[#F3F5EE] text-[#374151] hover:bg-[#E7ECE0]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-56 rounded-2xl bg-white border border-[#E5E8DF] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E5E8DF] p-10 text-center">
          <p className="font-display font-semibold text-base text-[#111827]">
            Tidak ada jadwal kegiatan yang sesuai
          </p>
          <p className="mt-1 text-sm text-[#6B7280]">
            Coba ubah kata kunci pencarian atau pilih filter sumber agenda lain.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((item) => {
            const isExternal = item.sumber_kegiatan === 'luar_organisasi';
            return (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-[#E5E8DF] p-5 sm:p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280] mb-2">
                        <span
                          className={`font-semibold ${
                            isExternal ? 'text-[#B45309]' : 'text-[#0B6B3A]'
                          }`}
                        >
                          {isExternal
                            ? 'Info Cabang / Desa Lain'
                            : 'Kegiatan Desa Pagerwesi'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.kategori}</span>
                      </div>

                      <h2 className="font-display font-bold text-lg sm:text-xl text-[#111827] leading-snug">
                        <button
                          type="button"
                          onClick={() => onNavigate(`/kegiatan/${item.id}`)}
                          className="text-left hover:text-[#0B6B3A] transition-colors cursor-pointer"
                        >
                          {item.judul}
                        </button>
                      </h2>
                    </div>

                    {item.poster_url && (
                      <button
                        type="button"
                        onClick={() => setPosterUrl(item.poster_url)}
                        aria-label={`Lihat poster ${item.judul}`}
                        className="w-20 h-24 rounded-xl overflow-hidden border border-[#E5E8DF] shrink-0 cursor-pointer"
                      >
                        <SafeImage
                          src={item.poster_url}
                          alt={`Poster ${item.judul}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    )}
                  </div>

                  <p className="mt-3 text-sm text-[#4B5563] line-clamp-3 leading-relaxed">
                    {item.deskripsi}
                  </p>

                  <div className="mt-4 space-y-1.5 text-sm text-[#374151]">
                    <p className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#0B6B3A] shrink-0" aria-hidden="true" />
                      <span className="tabular-nums">
                        {formatTanggalID(item.tanggal_pelaksanaan)}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#0B6B3A] shrink-0" aria-hidden="true" />
                      <span>{item.waktu_pelaksanaan}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#0B6B3A] shrink-0" aria-hidden="true" />
                      <span>{item.lokasi}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#0B6B3A] shrink-0" aria-hidden="true" />
                      <span>{item.penyelenggara}</span>
                    </p>
                  </div>

                  {isExternal && (
                    <p className="mt-3 text-xs text-[#92400E] bg-[#FEF3C7]/60 rounded-lg px-3 py-2">
                      Informasi & undangan kegiatan eksternal yang dapat diikuti oleh anggota IPNU-IPPNU Desa Pagerwesi.
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-[#E5E8DF] flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/kegiatan/${item.id}`)}
                    className="px-3.5 py-2 rounded-lg border border-[#D8DDD0] hover:bg-[#F3F5EE] text-sm font-semibold text-[#111827] min-h-[42px] cursor-pointer transition-colors"
                  >
                    Lihat Detail
                  </button>

                  <a
                    href={buildWhatsAppShareUrl(item)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#0B6B3A] hover:bg-[#08522C] text-white text-sm font-semibold min-h-[42px] transition-colors"
                  >
                    <Share2 className="w-4 h-4" aria-hidden="true" />
                    Bagikan ke WhatsApp
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Lightbox
        images={posterUrl ? [{ url: posterUrl, caption: 'Poster Kegiatan' }] : []}
        currentIndex={posterUrl ? 0 : null}
        onClose={() => setPosterUrl(null)}
        onChangeIndex={() => {}}
      />
    </div>
  );
}