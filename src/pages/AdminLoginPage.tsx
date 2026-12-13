import React, { useState } from 'react';
import { apiFetch, setAuthToken } from '../lib/api';
import type { PublicAdminInfo } from '../types';

interface AdminLoginPageProps {
  needsInitialSetup: boolean;
  envManaged: boolean;
  onSuccess: (admin: PublicAdminInfo) => void;
  onBack: () => void;
}

const inputClass =
  'w-full px-4 py-3 rounded-xl border border-[#E5E8DF] bg-white text-base focus:outline-none focus:ring-2 focus:ring-[#0B6B3A]';

export function AdminLoginPage({
  needsInitialSetup,
  onSuccess,
  onBack,
}: AdminLoginPageProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (needsInitialSetup) {
      if (password.length < 8) {
        setError('Password minimal 8 karakter.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Konfirmasi password tidak cocok.');
        return;
      }
    }

    setLoading(true);
    try {
      const res = await apiFetch<{ token: string; admin: PublicAdminInfo }>(
        needsInitialSetup ? '/api/auth/setup' : '/api/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({ username: username.trim(), password }),
        }
      );
      setAuthToken(res.token);
      onSuccess(res.admin);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-lg p-8">
        <div className="text-center mb-8">
          <h1 className="font-display font-extrabold text-4xl text-[#0B6B3A]">SIAGA</h1>
          <p className="mt-2 text-gray-600">Sistem Informasi Agenda Kegiatan</p>
          <p className="text-sm text-gray-400">IPNU-IPPNU Desa Pagerwesi</p>
          {needsInitialSetup && (
            <p className="mt-3 text-sm text-[#0B6B3A]">
              Buat akun admin pertama untuk mulai menggunakan portal.
            </p>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block font-semibold mb-2">Username</label>
            <input
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block font-semibold mb-2">Password</label>
            <input
              type="password"
              required
              autoComplete={needsInitialSetup ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
          </div>

          {needsInitialSetup && (
            <div>
              <label className="block font-semibold mb-2">Konfirmasi Password</label>
              <input
                type="password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputClass}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#0B6B3A] hover:bg-[#08522C] disabled:opacity-60 text-white font-bold text-lg transition-colors cursor-pointer"
          >
            {loading ? 'Memproses...' : needsInitialSetup ? 'Buat Akun & Masuk' : 'Login'}
          </button>
        </form>

        <button
          type="button"
          onClick={onBack}
          className="mt-6 block mx-auto text-sm text-gray-400 hover:text-[#0B6B3A] cursor-pointer"
        >
          ← Kembali ke Beranda
        </button>
      </div>
    </div>
  );
}