import React, { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  ExternalLink,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  MessageSquare,
  Settings,
  X,
} from 'lucide-react';
import { SiagaBrandEmblem } from '../../components/OrgLogos';
import { apiFetch, setAuthToken } from '../../lib/api';
import type {
  DashboardData,
  KegiatanItem,
  PengaturanSitus,
  PengumumanItem,
  PesanMasukItem,
  PublicAdminInfo,
  SuratMasukItem,
} from '../../types';
import { AdminKegiatanSection } from './AdminKegiatanSection';
import { AdminLaporanSection } from './AdminLaporanSection';
import { AdminOverview } from './AdminOverview';
import { AdminPengaturanSection } from './AdminPengaturanSection';
import { AdminPengumumanSection } from './AdminPengumumanSection';
import { AdminPesanSection } from './AdminPesanSection';
import { AdminSuratSection } from './AdminSuratSection';

export type AdminTab =
  | 'dashboard'
  | 'jadwal'
  | 'riwayat'
  | 'pengumuman'
  | 'pesan'
  | 'surat'
  | 'laporan'
  | 'pengaturan';

interface AdminPortalProps {
  admin: PublicAdminInfo;
  onUpdatedAdmin: (admin: PublicAdminInfo) => void;
  onLogout: () => void;
  onNavigatePublic: (path: string) => void;
}

const SIDEBAR_MENUS: Array<{
  id: AdminTab;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'jadwal', label: 'Jadwal Kegiatan', icon: <Calendar className="w-4 h-4" /> },
  { id: 'riwayat', label: 'Riwayat', icon: <History className="w-4 h-4" /> },
  { id: 'pengumuman', label: 'Pengumuman', icon: <Megaphone className="w-4 h-4" /> },
  { id: 'pesan', label: 'Pesan Masuk', icon: <MessageSquare className="w-4 h-4" /> },
  {
    id: 'surat',
    label: 'Surat Masuk / Undangan',
    icon: <Mail className="w-4 h-4" />,
  },
  { id: 'laporan', label: 'Laporan', icon: <FileText className="w-4 h-4" /> },
  { id: 'pengaturan', label: 'Pengaturan', icon: <Settings className="w-4 h-4" /> },
];

export function AdminPortal({
  admin,
  onUpdatedAdmin,
  onLogout,
  onNavigatePublic,
}: AdminPortalProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [kegiatan, setKegiatan] = useState<KegiatanItem[]>([]);
  const [pengumuman, setPengumuman] = useState<PengumumanItem[]>([]);
  const [pesan, setPesan] = useState<PesanMasukItem[]>([]);
  const [surat, setSurat] = useState<SuratMasukItem[]>([]);
  const [pengaturan, setPengaturan] = useState<PengaturanSitus | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshAll = useCallback(async () => {
    const [dashRes, kegRes, pengRes, pesanRes, suratRes, setRes] = await Promise.all([
      apiFetch<DashboardData>('/api/dashboard'),
      apiFetch<KegiatanItem[]>('/api/kegiatan?status=all'),
      apiFetch<PengumumanItem[]>('/api/pengumuman?includeDrafts=true'),
      apiFetch<PesanMasukItem[]>('/api/pesan'),
      apiFetch<SuratMasukItem[]>('/api/surat'),
      apiFetch<PengaturanSitus>('/api/pengaturan'),
    ]);
    setDashboard(dashRes);
    setKegiatan(kegRes);
    setPengumuman(pengRes);
    setPesan(pesanRes);
    setSurat(suratRes);
    setPengaturan(setRes);
  }, []);

  useEffect(() => {
    setLoading(true);
    refreshAll()
      .catch(() => {
        // Handled cleanly if session expired
      })
      .finally(() => setLoading(false));
  }, [refreshAll]);

  const handleLogout = async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setAuthToken(null);
    onLogout();
  };

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F7F8F3] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-[#E5E8DF] no-print">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-[#E5E8DF]">
          <SiagaBrandEmblem className="w-8 h-8 shrink-0" />
          <div className="min-w-0">
            <p className="font-display font-bold text-sm text-[#111827] truncate">
              SIAGA Admin
            </p>
            <p className="text-[11px] text-[#0B6B3A] font-medium truncate">
              Desa Pagerwesi
            </p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {SIDEBAR_MENUS.map((m) => {
            const active = activeTab === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => selectTab(m.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B6B3A] text-white font-semibold'
                    : 'text-[#374151] hover:bg-[#F3F5EE]'
                }`}
              >
                {m.icon}
                <span className="truncate">{m.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#E5E8DF] space-y-1">
          <button
            type="button"
            onClick={() => onNavigatePublic('/')}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#374151] hover:bg-[#F3F5EE] cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Lihat Portal Publik</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-red-700 hover:bg-red-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Admin Topbar */}
      <header className="lg:hidden sticky top-0 z-40 bg-white border-b border-[#E5E8DF] px-4 h-16 flex items-center justify-between no-print">
        <div className="flex items-center gap-2.5">
          <SiagaBrandEmblem className="w-8 h-8 shrink-0" />
          <span className="font-display font-bold text-sm text-[#111827]">
            Admin Desa Pagerwesi
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label="Menu Admin"
          className="w-11 h-11 rounded-lg border border-[#D8DDD0] flex items-center justify-center cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-[#E5E8DF] px-4 py-3 space-y-1 no-print">
          {SIDEBAR_MENUS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => selectTab(m.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-medium min-h-[44px] cursor-pointer ${
                activeTab === m.id
                  ? 'bg-[#0B6B3A] text-white font-semibold'
                  : 'text-[#374151] hover:bg-[#F3F5EE]'
              }`}
            >
              {m.icon}
              <span>{m.label}</span>
            </button>
          ))}
          <div className="pt-2 border-t border-[#E5E8DF] flex flex-col gap-1">
            <button
              type="button"
              onClick={() => onNavigatePublic('/')}
              className="w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-medium text-[#374151] cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Lihat Portal Publik</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-medium text-red-700 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 min-w-0">
        <div className="hidden lg:flex items-center justify-between h-16 px-8 bg-white border-b border-[#E5E8DF] no-print">
          <p className="text-xs font-medium text-[#6B7280]">
            Sistem Informasi Agenda & Kegiatan · PR IPNU-IPPNU Desa Pagerwesi
          </p>
          <p className="text-xs font-semibold text-[#111827]">
            {admin.nama_lengkap} · <span className="text-[#0B6B3A]">{admin.jabatan}</span>
          </p>
        </div>

        <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
          {activeTab === 'dashboard' && (
            <AdminOverview data={dashboard} loading={loading} onSelectTab={selectTab} />
          )}
          {activeTab === 'jadwal' && (
            <AdminKegiatanSection
              mode="jadwal"
              items={kegiatan}
              onRefresh={refreshAll}
            />
          )}
          {activeTab === 'riwayat' && (
            <AdminKegiatanSection
              mode="riwayat"
              items={kegiatan}
              onRefresh={refreshAll}
            />
          )}
          {activeTab === 'pengumuman' && (
            <AdminPengumumanSection items={pengumuman} onRefresh={refreshAll} />
          )}
          {activeTab === 'pesan' && (
            <AdminPesanSection items={pesan} onRefresh={refreshAll} />
          )}
          {activeTab === 'surat' && (
            <AdminSuratSection items={surat} onRefresh={refreshAll} />
          )}
          {activeTab === 'laporan' && (
            <AdminLaporanSection
              kegiatan={kegiatan}
              pengumuman={pengumuman}
              surat={surat}
              pengaturan={pengaturan}
            />
          )}
          {activeTab === 'pengaturan' && pengaturan && (
            <AdminPengaturanSection
              admin={admin}
              pengaturan={pengaturan}
              storageMode={dashboard?.storageMode || 'local'}
              onUpdatedAdmin={onUpdatedAdmin}
              onRefresh={refreshAll}
            />
          )}
        </div>
      </main>
    </div>
  );
}
