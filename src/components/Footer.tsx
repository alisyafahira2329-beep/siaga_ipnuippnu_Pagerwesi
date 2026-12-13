import React from 'react';
import { LogoIPNU, LogoIPPNU, LogoNU } from './OrgLogos';
import type { PengaturanSitus } from '../types';

interface FooterProps {
  pengaturan: PengaturanSitus | null;
  onNavigate: (path: string) => void;
}

export function Footer({ pengaturan, onNavigate }: FooterProps) {
  return (
    <footer className="bg-white border-t border-[#E5E8DF] mt-16 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5">

          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E5E8DF] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#6B7280]">
          <p>
            © {new Date().getFullYear()} PR IPNU-IPPNU Desa Pagerwesi. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </div>
    </footer>
  );
}
