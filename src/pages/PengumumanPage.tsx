import React, { useMemo, useState } from 'react';
import { Megaphone, Search } from 'lucide-react';
import { Lightbox } from '../components/Lightbox';
import { SafeImage } from '../components/SafeImage';
import { formatTanggalID } from '../lib/format';
import type { PengumumanItem } from '../types';

interface PengumumanPageProps {
  pengumuman: PengumumanItem[];
  loading: boolean;
}

export function PengumumanPage({ pengumuman, loading }: PengumumanPageProps) {
  const [search, setSearch] = useState('');
  const [zoomImage, setZoomImage] = useState<{ url: string; caption: string } | null>(null);

  const filtered = useMemo(() => {
    if (!search.trim()) return pengumuman;
    const q = search.toLowerCase();
    return pengumuman.filter(
      (p) =>
        p.judul.toLowerCase().includes(q) ||
        p.isi.toLowerCase().includes(q) ||
        p.penulis.toLowerCase().includes(q)
    );
  }, [pengumuman, search]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <div className="mb-7">
        <p className="text-xs sm:text-sm font-semibold text-[#0B6B3A]">
          Informasi Resmi Organisasi
        </p>
        <h1 className="mt-1 font-display font-extrabold text-3xl sm:text-4xl text-[#111827]">
          Pengumuman
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#4B5563]">
          Pengumuman, edaran, dan informasi terbaru dari Pimpinan Ranting IPNU-IPPNU Desa Pagerwesi.
        </p>
      </div>

      <div className="mb-6 relative">
        <Search
          className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari judul atau isi pengumuman..."
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#D8DDD0] bg-white text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#0B6B3A]"
        />
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-40 rounded-2xl bg-white border border-[#E5E8DF] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E5E8DF] p-10 text-center">
          <Megaphone className="w-8 h-8 text-[#0B6B3A]/60 mx-auto mb-2" aria-hidden="true" />
          <p className="font-display font-semibold text-[#111827]">Belum ada pengumuman</p>
          <p className="text-sm text-[#6B7280] mt-1">
            Informasi pengumuman terbaru akan ditampilkan di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-2xl border border-[#E5E8DF] p-5 sm:p-7 flex flex-col md:flex-row gap-6"
            >
              {item.gambar_url && (
                <button
                  type="button"
                  onClick={() =>
                    setZoomImage({ url: item.gambar_url!, caption: item.judul })
                  }
                  className="w-full md:w-52 h-56 md:h-auto rounded-xl overflow-hidden border border-[#E5E8DF] shrink-0 cursor-pointer"
                >
                  <SafeImage
                    src={item.gambar_url}
                    alt={item.judul}
                    className="w-full h-full object-cover"
                    fallbackTitle={item.judul}
                  />
                </button>
              )}

              <div className="flex-1 min-w-0">
                <p className="text-xs text-[#6B7280] tabular-nums">
                  Dipublikasikan {formatTanggalID(item.tanggal_publikasi)} · {item.penulis}
                </p>
                <h2 className="mt-1.5 font-display font-bold text-xl text-[#111827] leading-snug">
                  {item.judul}
                </h2>
                <p className="mt-3 text-[15px] text-[#374151] leading-relaxed whitespace-pre-line">
                  {item.isi}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      <Lightbox
        images={zoomImage ? [zoomImage] : []}
        currentIndex={zoomImage ? 0 : null}
        onClose={() => setZoomImage(null)}
        onChangeIndex={() => {}}
      />
    </div>
  );
}