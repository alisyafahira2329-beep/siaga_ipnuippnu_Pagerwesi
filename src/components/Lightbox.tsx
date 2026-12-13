import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export interface LightboxImage {
  url: string;
  caption?: string;
}

interface LightboxProps {
  images: LightboxImage[];
  currentIndex: number | null;
  onClose: () => void;
  onChangeIndex: (idx: number) => void;
}

export function Lightbox({
  images,
  currentIndex,
  onClose,
  onChangeIndex,
}: LightboxProps) {
  useEffect(() => {
    if (currentIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && images.length > 1) {
        onChangeIndex((currentIndex + 1) % images.length);
      }
      if (e.key === 'ArrowLeft' && images.length > 1) {
        onChangeIndex((currentIndex - 1 + images.length) % images.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIndex, images.length, onClose, onChangeIndex]);

  if (currentIndex === null || !images[currentIndex]) return null;
  const active = images[currentIndex];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Penampil foto dokumentasi"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup tampilan foto"
        className="absolute top-4 right-4 w-11 h-11 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
      >
        <X className="w-6 h-6" />
      </button>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex((currentIndex - 1 + images.length) % images.length);
            }}
            aria-label="Foto sebelumnya"
            className="absolute left-3 md:left-6 w-11 h-11 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex((currentIndex + 1) % images.length);
            }}
            aria-label="Foto berikutnya"
            className="absolute right-3 md:right-6 w-11 h-11 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      <div
        className="max-w-4xl w-full flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={active.url}
          alt={active.caption || 'Foto dokumentasi kegiatan'}
          referrerPolicy="no-referrer"
          className="max-h-[78vh] w-auto max-w-full rounded-xl object-contain bg-black/40"
        />
        {(active.caption || images.length > 1) && (
          <div className="mt-3 text-center text-white/90 text-sm px-4">
            {active.caption && <p className="font-medium">{active.caption}</p>}
            {images.length > 1 && (
              <p className="text-xs text-white/60 mt-1 tabular-nums">
                Foto {currentIndex + 1} dari {images.length}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
