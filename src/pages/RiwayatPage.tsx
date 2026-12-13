import React, { useMemo, useState } from 'react';
import { ArrowRight, Calendar, Camera, CheckCircle2, MapPin, Search } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { formatTanggalID } from '../lib/format';
import type { KegiatanItem } from '../types';

interface RiwayatPageProps {
  riwayat: KegiatanItem[];
  loading: boolean;
  onNavigate: (path: string) => void;
}

export function RiwayatPage({ riwayat, loading, onNavigate }: RiwayatPageProps) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return riwayat;
    const q = search.toLowerCase();
    return riwayat.filter(
      (item) =>
        item.judul.toLowerCase().includes(q) ||
        item.lokasi.toLowerCase().includes(q) ||
        item.deskripsi.toLowerCase().includes(q)
    );
  }, [riwayat, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <div className="mb-7">
        <p className="text-xs sm:text-sm font-semibold text-[#0B6B3A]">
          Arsip Kegiatan & Galeri Foto · PR IPNU-IPPNU Desa Pagerwesi
        </p>
        <h1 className="mt-1 font-display font-extrabold text-3xl sm:text-4xl text-[#111827]">
          Riwayat Kegiatan & Dokumentasi
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#4B5563] max-w-3xl">
          Seluruh kegiatan yang telah selesai dilaksanakan oleh IPNU-IPPNU Desa Pagerwesi beserta cerita kegiatan dan galeri foto dokumentasi.
        </p>
      </div>

      <div className="mb-7 relative max-w-xl">
        <Search
          className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari riwayat kegiatan atau lokasi..."
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#D8DDD0] bg-white text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#0B6B3A]"
        />
      </div>

      {loading ? (
        <div className="space-y-6">
          {[1, 2].map((n) => (
            <div key={n} className="h-64 rounded-2xl bg-white border border-[#E5E8DF] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E5E8DF] p-10 text-center">
          <p className="font-display font-semibold text-[#111827]">
            Belum ada riwayat kegiatan selesai
          </p>
          <p className="text-sm text-[#6B7280] mt-1">
            Kegiatan yang telah selesai dilaksanakan akan tampil di sini beserta dokumentasinya.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.map((item) => {
            const docs = item.dokumentasi || [];
            return (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-[#E5E8DF] p-5 sm:p-7"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280] mb-2">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#0B6B3A]">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Status: Selesai
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.kategori}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.penyelenggara}</span>
                    </div>

                    <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#111827]">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/riwayat/${item.id}`)}
                        className="text-left hover:text-[#0B6B3A] transition-colors cursor-pointer"
                      >
                        {item.judul}
                      </button>
                    </h2>

                    <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-[#4B5563]">
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Calendar className="w-4 h-4 text-[#0B6B3A]" aria-hidden="true" />
                        Tanggal: {formatTanggalID(item.tanggal_pelaksanaan)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-[#0B6B3A]" aria-hidden="true" />
                        Lokasi: {item.lokasi}
                      </span>
                    </div>

                    <div className="mt-4">
                      <p className="text-xs font-semibold text-[#6B7280] mb-1">
                        Deskripsi Kegiatan
                      </p>
                      <p className="text-[15px] text-[#374151] leading-relaxed">
                        {item.deskripsi}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate(`/riwayat/${item.id}`)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B6B3A] hover:bg-[#08522C] text-white text-sm font-semibold min-h-[44px] shrink-0 self-start cursor-pointer transition-colors"
                  >
                    Buka Halaman Detail & Galeri
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Galeri Dokumentasi Terintegrasi di bawah deskripsi */}
                <div className="mt-6 pt-5 border-t border-[#E5E8DF]">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-semibold text-[#111827] inline-flex items-center gap-2">
                      <Camera className="w-4 h-4 text-[#0B6B3A]" aria-hidden="true" />
                      Dokumentasi ({docs.length} foto)
                    </p>
                    {docs.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onNavigate(`/riwayat/${item.id}`)}
                        className="text-xs font-semibold text-[#0B6B3A] hover:underline cursor-pointer"
                      >
                        Perbesar Foto
                      </button>
                    )}
                  </div>

                  {docs.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {docs.slice(0, 4).map((doc) => (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => onNavigate(`/riwayat/${item.id}`)}
                          className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-[#E5E8DF] cursor-pointer text-left"
                        >
                          <SafeImage
                            src={doc.foto_url}
                            alt={doc.keterangan || item.judul}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                            fallbackTitle={item.judul}
                          />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-[#6B7280]">
                      Belum ada foto dokumentasi yang diunggah untuk kegiatan ini.
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}