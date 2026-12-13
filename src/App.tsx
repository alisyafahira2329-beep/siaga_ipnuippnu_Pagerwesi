import React, { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { apiFetch } from './lib/api';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminPortal } from './pages/admin/AdminPortal';
import { BerandaPage } from './pages/BerandaPage';
import { DetailKegiatanPage } from './pages/DetailKegiatanPage';
import { JadwalPage } from './pages/JadwalPage';
import { KontakPage } from './pages/KontakPage';
import { PengumumanPage } from './pages/PengumumanPage';
import { RiwayatPage } from './pages/RiwayatPage';
import type {
  KegiatanItem,
  PengaturanSitus,
  PengumumanItem,
  PublicAdminInfo,
  PublicBootstrap,
} from './types';

interface AuthStatusResponse {
  needsInitialSetup: boolean;
  envManaged: boolean;
  authenticated: boolean;
  admin: PublicAdminInfo | null;
}

export default function App() {
  const [path, setPath] = useState<string>(() => window.location.pathname || '/');
  const [bootstrap, setBootstrap] = useState<PublicBootstrap | null>(null);
  const [jadwalList, setJadwalList] = useState<KegiatanItem[]>([]);
  const [riwayatList, setRiwayatList] = useState<KegiatanItem[]>([]);
  const [pengumumanList, setPengumumanList] = useState<PengumumanItem[]>([]);
  const [pengaturan, setPengaturan] = useState<PengaturanSitus | null>(null);
  const [loadingPublic, setLoadingPublic] = useState(true);

  const [adminUser, setAdminUser] = useState<PublicAdminInfo | null>(null);
  const [authStatus, setAuthStatus] = useState<{
    needsInitialSetup: boolean;
    envManaged: boolean;
    checked: boolean;
  }>({
    needsInitialSetup: false,
    envManaged: false,
    checked: false,
  });

  const navigate = useCallback((nextPath: string) => {
    if (nextPath !== window.location.pathname) {
      window.history.pushState({}, '', nextPath);
    }
    setPath(nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const loadPublicData = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const [bootRes, jadwalRes, riwayatRes, pengRes] = await Promise.all([
        apiFetch<PublicBootstrap>('/api/public/bootstrap'),
        apiFetch<KegiatanItem[]>('/api/kegiatan?status=akan_datang'),
        apiFetch<KegiatanItem[]>('/api/kegiatan?status=selesai'),
        apiFetch<PengumumanItem[]>('/api/pengumuman'),
      ]);
      setBootstrap(bootRes);
      setPengaturan(bootRes.pengaturan);
      setJadwalList(jadwalRes);
      setRiwayatList(riwayatRes);
      setPengumumanList(pengRes);
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  const checkAuthStatus = useCallback(async () => {
    try {
      const res = await apiFetch<AuthStatusResponse>('/api/auth/status');
      setAuthStatus({
        needsInitialSetup: res.needsInitialSetup,
        envManaged: res.envManaged,
        checked: true,
      });
      setAdminUser(res.admin);
    } catch {
      setAuthStatus((prev) => ({ ...prev, checked: true }));
    }
  }, []);

  useEffect(() => {
    loadPublicData();
    checkAuthStatus();
  }, [loadPublicData, checkAuthStatus]);

  // Admin portal routes
  if (path.startsWith('/admin')) {
    if (!authStatus.checked) {
      return (
        <div className="min-h-screen bg-[#F7F8F3] flex items-center justify-center">
          <p className="text-sm text-[#4B5563]">Memeriksa sesi admin...</p>
        </div>
      );
    }

    if (!adminUser) {
      return (
        <div className="min-h-screen bg-[#F7F8F3]">
          <AdminLoginPage
            needsInitialSetup={authStatus.needsInitialSetup}
            envManaged={authStatus.envManaged}
            onSuccess={(admin) => {
              setAdminUser(admin);
              setAuthStatus((prev) => ({ ...prev, needsInitialSetup: false }));
            }}
            onBack={() => navigate('/')}
          />
        </div>
      );
    }

    return (
      <AdminPortal
        admin={adminUser}
        onUpdatedAdmin={(updated) => setAdminUser(updated)}
        onLogout={() => {
          setAdminUser(null);
          loadPublicData();
          navigate('/');
        }}
        onNavigatePublic={(publicPath) => {
          loadPublicData();
          navigate(publicPath);
        }}
      />
    );
  }

  // Public portal routes
  const renderPublicView = () => {
    if (path === '/' || path === '') {
      return (
        <BerandaPage
          data={bootstrap}
          loading={loadingPublic}
          onNavigate={navigate}
        />
      );
    }
    if (path.startsWith('/jadwal')) {
      return (
        <JadwalPage
          kegiatan={jadwalList}
          loading={loadingPublic}
          onNavigate={navigate}
        />
      );
    }
    if (path.startsWith('/kegiatan/')) {
      const id = path.replace('/kegiatan/', '').split('/')[0];
      return (
        <DetailKegiatanPage id={id} mode="kegiatan" onNavigate={navigate} />
      );
    }
    if (path.startsWith('/pengumuman')) {
      return (
        <PengumumanPage pengumuman={pengumumanList} loading={loadingPublic} />
      );
    }
    if (path === '/riwayat') {
      return (
        <RiwayatPage
          riwayat={riwayatList}
          loading={loadingPublic}
          onNavigate={navigate}
        />
      );
    }
    if (path.startsWith('/riwayat/')) {
      const id = path.replace('/riwayat/', '').split('/')[0];
      return (
        <DetailKegiatanPage id={id} mode="riwayat" onNavigate={navigate} />
      );
    }
    if (path.startsWith('/kontak')) {
      return <KontakPage pengaturan={pengaturan} />;
    }

    return (
      <BerandaPage
        data={bootstrap}
        loading={loadingPublic}
        onNavigate={navigate}
      />
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F3] text-[#111827]">
      <Navbar currentPath={path} onNavigate={navigate} />
      <main className="flex-1">{renderPublicView()}</main>
      <Footer pengaturan={pengaturan} onNavigate={navigate} />
    </div>
  );
}
