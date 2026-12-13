import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Share2,
  Users,
} from 'lucide-react';
import { Lightbox } from '../components/Lightbox';
import { SafeImage } from '../components/SafeImage';
import { apiFetch } from '../lib/api';
import { buildWhatsAppShareUrl, formatTanggalID } from '../lib/format';
import type { KegiatanItem } from '../types';

interface DetailKegiatanPageProps {
  id: string;
  mode: 'kegiatan' | 'riwayat';
  onNavigate: (path: string) => void;
}

export function DetailKegiatanPage({ id, mode, onNavigate }: DetailKegiatanPageProps) {
  const [item, setItem] = useState<KegiatanItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    apiFetch<KegiatanItem>(`/api/kegiatan/${encodeURIComponent(id)}`)
      .then((res) => {
        if (!cancelled) setItem(res);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="h-72 rounded-2xl bg-white border border-[#E5E8DF] animate-pulse" />
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center">
        <div className="bg-white rounded-2xl border border-[#E5E8DF] p-8">
          <h1 className="font-display font-bold text-xl text-[#111827]">
            Kegiatan tidak ditemukan
          </h1>
          <p className="mt-2 text-sm text-[#6B7280]">
            {error || 'Data kegiatan mungkin telah dihapus atau dipindahkan.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate(mode === 'riwayat' ? '/riwayat' : '/jadwal')}
            className="mt-5 px-5 py-2.5 rounded-lg bg-[#0B6B3A] text-white text-sm font-semibold cursor-pointer"
          >
            Kembali ke Daftar
          </button>
        </div>
      </div>
    );
  }

  const docs = item.dokumentasi || [];
  const galleryImages = docs.map((d) => ({
    url: d.foto_url,
    caption: d.keterangan || item.judul,
  }));

  const isCompleted = item.status === 'selesai';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <button
        type="button"
        onClick={() => onNavigate(isCompleted ? '/riwayat' : '/jadwal')}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B6B3A] hover:underline mb-6 cursor-pointer min-h-[40px]"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Kembali ke {isCompleted ? 'Riwayat Kegiatan' : 'Jadwal Kegiatan'}
      </button>

      <article className="bg-white rounded-2xl border border-[#E5E8DF] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280] mb-2">
          <span className="inline-flex items-center gap-1 font-semibold text-[#0B6B3A]">
            {isCompleted && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
            Status: {isCompleted ? 'Selesai' : 'Akan Datang'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {item.sumber_kegiatan === 'luar_organisasi'
              ? 'Informasi Kegiatan Cabang / Desa Lain'
              : 'Agenda PR IPNU-IPPNU Desa Pagerwesi'}
          </span>
          <span aria-hidden="true">·</span>
          <span>{item.kategori}</span>
        </div>

        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#111827] leading-tight">
          {item.judul}
        </h1>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-[#FAFBF7] border border-[#E5E8DF] text-sm text-[#374151]">
          <p className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#0B6B3A] shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              Tanggal: {formatTanggalID(item.tanggal_pelaksanaan)}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#0B6B3A] shrink-0" aria-hidden="true" />
            <span>Waktu: {item.waktu_pelaksanaan}</span>
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#0B6B3A] shrink-0" aria-hidden="true" />
            <span>Lokasi: {item.lokasi}</span>
          </p>
          <p className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#0B6B3A] shrink-0" aria-hidden="true" />
            <span>Penyelenggara: {item.penyelenggara}</span>
          </p>
        </div>

        {item.poster_url && !isCompleted && (
          <div className="mt-6 rounded-xl overflow-hidden border border-[#E5E8DF] max-h-[420px]">
            <SafeImage
              src={item.poster_url}
              alt={`Poster ${item.judul}`}
              className="w-full max-h-[420px] object-cover"
              fallbackTitle={item.judul}
            />
          </div>
        )}

        <div className="mt-6">
          <h2 className="font-display font-bold text-lg text-[#111827] mb-2">
            Deskripsi Kegiatan
          </h2>
          <p className="text-[15px] sm:text-base text-[#374151] leading-relaxed whitespace-pre-line">
            {item.deskripsi}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={buildWhatsAppShareUrl(item)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B6B3A] hover:bg-[#08522C] text-white text-sm font-semibold min-h-[44px] transition-colors"
          >
            <Share2 className="w-4 h-4" aria-hidden="true" />
            Bagikan ke WhatsApp
          </a>

          {item.tautan_eksternal && (
            <a
              href={item.tautan_eksternal}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D8DDD0] hover:bg-[#F3F5EE] text-sm font-semibold text-[#111827] min-h-[44px] transition-colors"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              Tautan Info Terkait
            </a>
          )}
        </div>

        {/* Dokumentasi Foto (selalu tampil untuk riwayat selesai, atau jika sudah memiliki foto) */}
        {(isCompleted || docs.length > 0) && (
          <section className="mt-8 pt-7 border-t border-[#E5E8DF]">
            <h2 className="font-display font-bold text-xl text-[#111827] flex items-center gap-2 mb-4">
              <Camera className="w-5 h-5 text-[#0B6B3A]" aria-hidden="true" />
              Dokumentasi Foto ({docs.length})
            </h2>

            {docs.length === 0 ? (
              <p className="text-sm text-[#6B7280]">
                Belum ada foto dokumentasi yang diunggah untuk kegiatan ini.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {docs.map((doc, idx) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="group text-left rounded-xl overflow-hidden border border-[#E5E8DF] bg-[#FAFBF7] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6B3A]"
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      <SafeImage
                        src={doc.foto_url}
                        alt={doc.keterangan || `Dokumentasi ${idx + 1}`}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                        fallbackTitle={item.judul}
                      />
                    </div>
                    {doc.keterangan && (
                      <p className="p-3 text-xs text-[#374151] leading-snug">
                        {doc.keterangan}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            )}
          </section>
        )}
      </article>

      <Lightbox
        images={galleryImages}
        currentIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </div>
  );
}
