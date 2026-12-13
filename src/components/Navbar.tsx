import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SiagaBrandEmblem } from './OrgLogos';

export type PublicPage =
  | 'beranda'
  | 'jadwal'
  | 'pengumuman'
  | 'riwayat'
  | 'kontak';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const NAV_ITEMS: Array<{ label: string; path: string; match: (p: string) => boolean }> = [
  { label: 'Beranda', path: '/', match: (p) => p === '/' },
  {
    label: 'Jadwal Kegiatan',
    path: '/jadwal',
    match: (p) => p.startsWith('/jadwal') || p.startsWith('/kegiatan/'),
  },
  {
    label: 'Pengumuman',
    path: '/pengumuman',
    match: (p) => p.startsWith('/pengumuman'),
  },
  {
    label: 'Riwayat',
    path: '/riwayat',
    match: (p) => p.startsWith('/riwayat'),
  },
  {
    label: 'Kontak',
    path: '/kontak',
    match: (p) => p.startsWith('/kontak'),
  },
];

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAFBF7]/95 backdrop-blur-md border-b border-[#E5E8DF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('/')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6B3A] rounded-lg"
        >
          <SiagaBrandEmblem className="w-8 h-8 md:w-9 md:h-9 shrink-0" />
          <span className="font-display font-bold text-base md:text-lg tracking-tight text-[#111827] whitespace-nowrap">
            SIAGA IPNU-IPPNU
          </span>
        </button>

        {/* Zone 2: Desktop Navigation Links (Exact 5 items) */}
        <nav
          aria-label="Navigasi utama"
          className="hidden lg:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const active = item.match(currentPath);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleLinkClick(item.path)}
                className={`relative py-1.5 text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6B3A] rounded ${
                  active
                    ? 'text-[#0B6B3A] font-semibold'
                    : 'text-[#374151] hover:text-[#0B6B3A]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[2px] h-[2.5px] bg-[#0B6B3A] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action + Mobile Menu Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('/admin')}
            className="px-3.5 py-2 md:px-5 md:py-2.5 rounded-lg bg-[#0B6B3A] hover:bg-[#08522C] text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0B6B3A]"
          >
            Portal Admin
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="lg:hidden w-11 h-11 flex items-center justify-center rounded-lg border border-[#D8DDD0] bg-white text-[#111827] hover:bg-[#F1F4EC] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation Drawer (matching Screenshot 2) */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#FAFBF7] border-t border-[#E5E8DF] px-4 py-4 shadow-sm">
          <nav aria-label="Navigasi seluler" className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = item.match(currentPath);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleLinkClick(item.path)}
                  className={`w-full text-left px-3 py-3 rounded-lg text-[16px] font-medium min-h-[44px] flex items-center justify-between transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#ECF5EF] text-[#0B6B3A] font-semibold'
                      : 'text-[#111827] hover:bg-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="text-xs font-medium text-[#0B6B3A]">Aktif</span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-4 pt-3 border-t border-[#E5E8DF]">
            <button
              type="button"
              onClick={() => handleLinkClick('/admin')}
              className="w-full py-3 px-4 rounded-lg bg-[#0B6B3A] hover:bg-[#08522C] text-white font-semibold text-[15px] min-h-[44px] transition-colors cursor-pointer"
            >
              Login Dashboard Admin
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
