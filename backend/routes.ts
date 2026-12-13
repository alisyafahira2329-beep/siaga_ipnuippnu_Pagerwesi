import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import JSZip from 'jszip';
import {
  clearAuthCookie,
  extractTokenFromRequest,
  hashPassword,
  requireAdminAuth,
  safeCompareStrings,
  setAuthCookie,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
  type AuthenticatedRequest,
} from './auth.js';
import { isSupabaseConfigured, store } from './store.js';
import type { PublicAdminInfo, StatusKegiatan, StatusPengumuman, StatusSurat, SumberKegiatan } from './types.js';
function cleanStr(val: unknown, maxLen = 5000): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isSafeUrlOrPath(val: unknown): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) {
    return trimmed.startsWith('//') ? null : trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function validateMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (mimeType === 'application/pdf') {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  return false;
}

function isEnvAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD?.trim());
}

export function createApiRouter(): express.Router {
  const router = express.Router();
  router.use(express.json({ limit: '8mb' }));

  // ---- HEALTH ----
  router.get('/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      mode: isSupabaseConfigured() ? 'supabase' : 'local',
    });
  });

  // ---- PUBLIC BOOTSTRAP & SETTINGS ----
  router.get('/pengaturan', async (_req: Request, res: Response) => {
    try {
      const pengaturan = await store.getPengaturan();
      res.json(pengaturan);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  router.put('/pengaturan', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const body = req.body ?? {};
      const updated = await store.updatePengaturan({
        nama_organisasi: cleanStr(body.nama_organisasi, 180) || undefined,
        deskripsi_singkat: cleanStr(body.deskripsi_singkat, 1000) || undefined,
        visi: cleanStr(body.visi, 1000) || undefined,
        misi: cleanStr(body.misi, 2000) || undefined,
        alamat_sekretariat: cleanStr(body.alamat_sekretariat, 300) || undefined,
        email_kontak: cleanStr(body.email_kontak, 150) || undefined,
        whatsapp_admin: cleanStr(body.whatsapp_admin, 30).replace(/[^0-9]/g, '') || undefined,
        ketua_ipnu: cleanStr(body.ketua_ipnu, 120) || undefined,
        ketua_ippnu: cleanStr(body.ketua_ippnu, 120) || undefined,
      });
      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  router.get('/public/bootstrap', async (_req: Request, res: Response) => {
    try {
      const [pengaturan, allKegiatan, publishedPengumuman] = await Promise.all([
        store.getPengaturan(),
        store.listKegiatan({ status: 'all' }),
        store.listPengumuman(true),
      ]);

      const upcoming = allKegiatan
        .filter((k) => k.status === 'akan_datang')
        .sort((a, b) => a.tanggal_pelaksanaan.localeCompare(b.tanggal_pelaksanaan));
      const completed = allKegiatan
        .filter((k) => k.status === 'selesai')
        .sort((a, b) => b.tanggal_pelaksanaan.localeCompare(a.tanggal_pelaksanaan));

      res.json({
        pengaturan,
        upcomingKegiatan: upcoming.slice(0, 4),
        recentHistory: completed.slice(0, 3),
        latestPengumuman: publishedPengumuman.slice(0, 3),
        stats: {
          akanDatang: upcoming.length,
          selesai: completed.length,
          pengumuman: publishedPengumuman.length,
        },
      });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // ---- AUTH ----
  router.get('/auth/status', async (req: Request, res: Response) => {
    try {
      const envManaged = isEnvAdminConfigured();
      const adminCount = envManaged ? 1 : await store.countAdmins();
      const token = extractTokenFromRequest(req);
      const admin = token ? verifySessionToken(token) : null;

      res.json({
        needsInitialSetup: !envManaged && adminCount === 0,
        envManaged,
        authenticated: Boolean(admin),
        admin,
      });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  router.post('/auth/setup', async (req: Request, res: Response) => {
    try {
      if (isEnvAdminConfigured()) {
        res.status(403).json({
          error: 'Akun admin dikelola melalui environment variable server.',
        });
        return;
      }
      const existingCount = await store.countAdmins();
      if (existingCount > 0) {
        res.status(409).json({
          error: 'Akun admin awal sudah dibuat. Silakan login menggunakan akun yang terdaftar.',
        });
        return;
      }

      const username = cleanStr(req.body?.username, 40).toLowerCase();
      const nama_lengkap =
        cleanStr(req.body?.nama_lengkap, 100) || 'Admin IPNU-IPPNU Desa Pagerwesi';
      const jabatan =
        cleanStr(req.body?.jabatan, 100) || 'Pengurus PR IPNU-IPPNU Desa Pagerwesi';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (!/^[a-z0-9_.-]{3,32}$/.test(username)) {
        res.status(400).json({
          error: 'Username harus 3–32 karakter (huruf kecil, angka, titik, atau garis bawah).',
        });
        return;
      }
      if (password.length < 8) {
        res.status(400).json({ error: 'Password minimal 8 karakter.' });
        return;
      }

      const created = await store.createAdmin({
        username,
        nama_lengkap,
        jabatan,
        password_hash: hashPassword(password),
      });

      const publicAdmin: PublicAdminInfo = {
        id: created.id,
        username: created.username,
        nama_lengkap: created.nama_lengkap,
        jabatan: created.jabatan,
      };
      const token = signSessionToken(publicAdmin);
      setAuthCookie(res, token, req);
      res.status(201).json({ token, admin: publicAdmin });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  router.post('/auth/login', async (req: Request, res: Response) => {
    try {
      const username = cleanStr(req.body?.username, 50).toLowerCase();
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (!username || !password) {
        res.status(400).json({ error: 'Username dan password wajib diisi.' });
        return;
      }

      if (isEnvAdminConfigured()) {
        const expectedUser = (process.env.ADMIN_USERNAME?.trim() || 'admin').toLowerCase();
        const expectedPass = process.env.ADMIN_PASSWORD?.trim() || '';
        if (
          !safeCompareStrings(username, expectedUser) ||
          !safeCompareStrings(password, expectedPass)
        ) {
          res.status(401).json({ error: 'Username atau password admin tidak sesuai.' });
          return;
        }
        const publicAdmin: PublicAdminInfo = {
          id: 'env-admin',
          username: expectedUser,
          nama_lengkap: 'Administrator Desa Pagerwesi',
          jabatan: 'Pengurus PR IPNU-IPPNU Desa Pagerwesi',
        };
        const token = signSessionToken(publicAdmin);
        setAuthCookie(res, token, req);
        res.json({ token, admin: publicAdmin });
        return;
      }

      const account = await store.findAdminByUsername(username);
      if (!account || !verifyPassword(password, account.password_hash)) {
        res.status(401).json({ error: 'Username atau password admin tidak sesuai.' });
        return;
      }

      const publicAdmin: PublicAdminInfo = {
        id: account.id,
        username: account.username,
        nama_lengkap: account.nama_lengkap,
        jabatan: account.jabatan,
      };
      const token = signSessionToken(publicAdmin);
      setAuthCookie(res, token, req);
      res.json({ token, admin: publicAdmin });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  router.post('/auth/logout', (req: Request, res: Response) => {
    clearAuthCookie(res, req);
    res.json({ ok: true });
  });

  router.get('/auth/me', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
    res.json({ admin: req.admin });
  });

  router.put('/auth/account', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (isEnvAdminConfigured() || req.admin?.id === 'env-admin') {
        res.status(400).json({
          error:
            'Kredensial admin saat ini dikelola melalui environment variables (ADMIN_USERNAME / ADMIN_PASSWORD). Ubah melalui pengaturan Secrets/Vercel.',
        });
        return;
      }

      const currentAdmin = await store.findAdminById(req.admin!.id);
      if (!currentAdmin) {
        res.status(404).json({ error: 'Akun admin tidak ditemukan.' });
        return;
      }

      const nama_lengkap = cleanStr(req.body?.nama_lengkap, 100) || currentAdmin.nama_lengkap;
      const jabatan = cleanStr(req.body?.jabatan, 100) || currentAdmin.jabatan;
      const newPassword = typeof req.body?.new_password === 'string' ? req.body.new_password : '';
      const currentPassword =
        typeof req.body?.current_password === 'string' ? req.body.current_password : '';

      const patch: {
        nama_lengkap: string;
        jabatan: string;
        password_hash?: string;
      } = { nama_lengkap, jabatan };

      if (newPassword) {
        if (!currentPassword || !verifyPassword(currentPassword, currentAdmin.password_hash)) {
          res.status(400).json({ error: 'Password saat ini tidak sesuai.' });
          return;
        }
        if (newPassword.length < 8) {
          res.status(400).json({ error: 'Password baru minimal 8 karakter.' });
          return;
        }
        patch.password_hash = hashPassword(newPassword);
      }

      const updated = await store.updateAdmin(currentAdmin.id, patch);
      if (!updated) {
        res.status(404).json({ error: 'Gagal memperbarui akun admin.' });
        return;
      }
      const publicAdmin: PublicAdminInfo = {
        id: updated.id,
        username: updated.username,
        nama_lengkap: updated.nama_lengkap,
        jabatan: updated.jabatan,
      };
      const token = signSessionToken(publicAdmin);
      setAuthCookie(res, token, req);
      res.json({ token, admin: publicAdmin });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // ---- KEGIATAN & DOKUMENTASI ----
  router.get('/kegiatan', async (req: Request, res: Response) => {
    try {
      const status = cleanStr(req.query.status, 30) || 'all';
      const sumber = cleanStr(req.query.sumber, 30) || 'all';
      const kategori = cleanStr(req.query.kategori, 60) || 'all';
      const q = cleanStr(req.query.q, 100);
      const list = await store.listKegiatan({ status, sumber, kategori, q });
      res.json(list);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  router.get('/kegiatan/:id', async (req: Request, res: Response) => {
    try {
      const item = await store.getKegiatanById(req.params.id);
      if (!item) {
        res.status(404).json({ error: 'Kegiatan tidak ditemukan.' });
        return;
      }
      res.json(item);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  router.post('/kegiatan', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const b = req.body ?? {};
      const judul = cleanStr(b.judul, 200);
      const tanggal_pelaksanaan = cleanStr(b.tanggal_pelaksanaan, 20);
      const waktu_pelaksanaan = cleanStr(b.waktu_pelaksanaan, 100) || '08:00 WIB - Selesai';
      const lokasi = cleanStr(b.lokasi, 200);
      const penyelenggara =
        cleanStr(b.penyelenggara, 150) || 'PR IPNU-IPPNU Desa Pagerwesi';
      const sumber_kegiatan: SumberKegiatan =
        b.sumber_kegiatan === 'luar_organisasi' ? 'luar_organisasi' : 'desa_pagerwesi';
      const kategori = cleanStr(b.kategori, 80) || 'Kaderisasi';
      const deskripsi = cleanStr(b.deskripsi, 4000);
      const status: StatusKegiatan = b.status === 'selesai' ? 'selesai' : 'akan_datang';
      const poster_url = isSafeUrlOrPath(b.poster_url);
      const tautan_eksternal = isSafeUrlOrPath(b.tautan_eksternal);

      if (!judul || !tanggal_pelaksanaan || !lokasi || !deskripsi) {
        res.status(400).json({
          error: 'Judul, tanggal pelaksanaan, lokasi, dan deskripsi kegiatan wajib diisi.',
        });
        return;
      }

      const created = await store.createKegiatan({
        judul,
        tanggal_pelaksanaan,
        waktu_pelaksanaan,
        lokasi,
        penyelenggara,
        sumber_kegiatan,
        kategori,
        deskripsi,
        poster_url,
        status,
        tautan_eksternal,
      });

      if (Array.isArray(b.dokumentasi_urls) && b.dokumentasi_urls.length > 0) {
        const validDocs = b.dokumentasi_urls
          .map((d: { foto_url?: unknown; keterangan?: unknown }) => ({
            foto_url: isSafeUrlOrPath(d?.foto_url),
            keterangan: cleanStr(d?.keterangan, 300),
          }))
          .filter((d: { foto_url: string | null }): d is { foto_url: string; keterangan: string } =>
            Boolean(d.foto_url)
          );
        if (validDocs.length > 0) {
          await store.addDokumentasi(created.id, validDocs);
        }
      }

      const full = await store.getKegiatanById(created.id);
      res.status(201).json(full);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  router.put('/kegiatan/:id', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const existing = await store.getKegiatanById(req.params.id);
      if (!existing) {
        res.status(404).json({ error: 'Kegiatan tidak ditemukan.' });
        return;
      }
      const b = req.body ?? {};
      const patch: Record<string, unknown> = {};
      if (b.judul !== undefined) patch.judul = cleanStr(b.judul, 200);
      if (b.tanggal_pelaksanaan !== undefined)
        patch.tanggal_pelaksanaan = cleanStr(b.tanggal_pelaksanaan, 20);
      if (b.waktu_pelaksanaan !== undefined)
        patch.waktu_pelaksanaan = cleanStr(b.waktu_pelaksanaan, 100);
      if (b.lokasi !== undefined) patch.lokasi = cleanStr(b.lokasi, 200);
      if (b.penyelenggara !== undefined) patch.penyelenggara = cleanStr(b.penyelenggara, 150);
      if (b.sumber_kegiatan !== undefined)
        patch.sumber_kegiatan =
          b.sumber_kegiatan === 'luar_organisasi' ? 'luar_organisasi' : 'desa_pagerwesi';
      if (b.kategori !== undefined) patch.kategori = cleanStr(b.kategori, 80);
      if (b.deskripsi !== undefined) patch.deskripsi = cleanStr(b.deskripsi, 4000);
      if (b.status !== undefined)
        patch.status = b.status === 'selesai' ? 'selesai' : 'akan_datang';
      if (b.poster_url !== undefined)
        patch.poster_url = b.poster_url ? isSafeUrlOrPath(b.poster_url) : null;
      if (b.tautan_eksternal !== undefined)
        patch.tautan_eksternal = b.tautan_eksternal
          ? isSafeUrlOrPath(b.tautan_eksternal)
          : null;

      const updated = await store.updateKegiatan(req.params.id, patch);
      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  router.delete(
    '/kegiatan/:id',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const deleted = await store.deleteKegiatan(req.params.id);
        if (!deleted) {
          res.status(404).json({ error: 'Kegiatan tidak ditemukan.' });
          return;
        }
        res.json({ ok: true });
      } catch (err) {
        res.status(500).json({ error: (err as Error).message });
      }
    }
  );

  router.post(
    '/kegiatan/:id/dokumentasi',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const existing = await store.getKegiatanById(req.params.id);
        if (!existing) {
          res.status(404).json({ error: 'Kegiatan tidak ditemukan.' });
          return;
        }
        const itemsRaw = Array.isArray(req.body?.items) ? req.body.items : [];
        const validItems = itemsRaw
          .map((item: { foto_url?: unknown; keterangan?: unknown }) => ({
            foto_url: isSafeUrlOrPath(item?.foto_url),
            keterangan: cleanStr(item?.keterangan, 300),
          }))
          .filter((i: { foto_url: string | null }): i is { foto_url: string; keterangan: string } =>
            Boolean(i.foto_url)
          );

        if (validItems.length === 0) {
          res.status(400).json({ error: 'Minimal 1 foto dokumentasi yang valid harus disertakan.' });
          return;
        }

        const added = await store.addDokumentasi(req.params.id, validItems);
        res.status(201).json(added);
      } catch (err) {
        res.status(500).json({ error: (err as Error).message });
      }
    }
  );

  router.delete(
    '/dokumentasi/:id',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const ok = await store.deleteDokumentasi(req.params.id);
        if (!ok) {
          res.status(404).json({ error: 'Foto dokumentasi tidak ditemukan.' });
          return;
        }
        res.json({ ok: true });
      } catch (err) {
        res.status(500).json({ error: (err as Error).message });
      }
    }
  );

  // ---- PENGUMUMAN ----
  router.get('/pengumuman', async (req: Request, res: Response) => {
    try {
      const wantsDrafts = req.query.includeDrafts === 'true';
      let isAdmin = false;
      if (wantsDrafts) {
        const token = extractTokenFromRequest(req);
        isAdmin = Boolean(token && verifySessionToken(token));
      }
      const list = await store.listPengumuman(!isAdmin);
      res.json(list);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  router.post(
    '/pengumuman',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const b = req.body ?? {};
        const judul = cleanStr(b.judul, 200);
        const isi = cleanStr(b.isi, 5000);
        const tanggal_publikasi =
          cleanStr(b.tanggal_publikasi, 20) || new Date().toISOString().slice(0, 10);
        const status: StatusPengumuman = b.status === 'draft' ? 'draft' : 'published';
        const gambar_url = isSafeUrlOrPath(b.gambar_url);
        const penulis =
          cleanStr(b.penulis, 120) ||
          req.admin?.nama_lengkap ||
          'Pengurus PR IPNU-IPPNU Desa Pagerwesi';

        if (!judul || !isi) {
          res.status(400).json({ error: 'Judul dan isi pengumuman wajib diisi.' });
          return;
        }

        const created = await store.createPengumuman({
          judul,
          isi,
          tanggal_publikasi,
          gambar_url,
          status,
          penulis,
        });
        res.status(201).json(created);
      } catch (err) {
        res.status(500).json({ error: (err as Error).message });
      }
    }
  );

  router.put(
    '/pengumuman/:id',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const b = req.body ?? {};
        const patch: Record<string, unknown> = {};
        if (b.judul !== undefined) patch.judul = cleanStr(b.judul, 200);
        if (b.isi !== undefined) patch.isi = cleanStr(b.isi, 5000);
        if (b.tanggal_publikasi !== undefined)
          patch.tanggal_publikasi = cleanStr(b.tanggal_publikasi, 20);
        if (b.status !== undefined)
          patch.status = b.status === 'draft' ? 'draft' : 'published';
        if (b.penulis !== undefined) patch.penulis = cleanStr(b.penulis, 120);
        if (b.gambar_url !== undefined)
          patch.gambar_url = b.gambar_url ? isSafeUrlOrPath(b.gambar_url) : null;

        const updated = await store.updatePengumuman(req.params.id, patch);
        if (!updated) {
          res.status(404).json({ error: 'Pengumuman tidak ditemukan.' });
          return;
        }
        res.json(updated);
      } catch (err) {
        res.status(500).json({ error: (err as Error).message });
      }
    }
  );

  router.delete(
    '/pengumuman/:id',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const ok = await store.deletePengumuman(req.params.id);
        if (!ok) {
          res.status(404).json({ error: 'Pengumuman tidak ditemukan.' });
          return;
        }
        res.json({ ok: true });
      } catch (err) {
        res.status(500).json({ error: (err as Error).message });
      }
    }
  );

  // ---- PESAN MASUK (KONTAK) ----
  router.post('/pesan', async (req: Request, res: Response) => {
    try {
      const b = req.body ?? {};
      const nama_pengirim = cleanStr(b.nama_pengirim, 120);
      const asal_organisasi = cleanStr(b.asal_organisasi, 150);
      const nomor_wa = cleanStr(b.nomor_wa, 30);
      const subjek = cleanStr(b.subjek, 160);
      const isi = cleanStr(b.isi, 3000);

      if (!nama_pengirim || !nomor_wa || !subjek || !isi) {
        res.status(400).json({
          error: 'Nama pengirim, nomor WhatsApp/kontak, subjek, dan isi pesan wajib diisi.',
        });
        return;
      }

      const created = await store.createPesan({
        nama_pengirim,
        asal_organisasi,
        nomor_wa,
        subjek,
        isi,
      });
      res.status(201).json(created);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  router.get('/pesan', requireAdminAuth, async (_req: AuthenticatedRequest, res: Response) => {
    try {
      const list = await store.listPesan();
      res.json(list);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  router.patch(
    '/pesan/:id',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const sudah_dibaca = Boolean(req.body?.sudah_dibaca);
        const updated = await store.updatePesanRead(req.params.id, sudah_dibaca);
        if (!updated) {
          res.status(404).json({ error: 'Pesan tidak ditemukan.' });
          return;
        }
        res.json(updated);
      } catch (err) {
        res.status(500).json({ error: (err as Error).message });
      }
    }
  );

  router.delete(
    '/pesan/:id',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const ok = await store.deletePesan(req.params.id);
        if (!ok) {
          res.status(404).json({ error: 'Pesan tidak ditemukan.' });
          return;
        }
        res.json({ ok: true });
      } catch (err) {
        res.status(500).json({ error: (err as Error).message });
      }
    }
  );

  // ---- SURAT MASUK / UNDANGAN ----
  router.get('/surat', requireAdminAuth, async (_req: AuthenticatedRequest, res: Response) => {
    try {
      const list = await store.listSurat();
      res.json(list);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  router.post('/surat', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const b = req.body ?? {};
      const nama_pengirim = cleanStr(b.nama_pengirim, 150);
      const asal_organisasi = cleanStr(b.asal_organisasi, 150);
      const perihal = cleanStr(b.perihal, 220);
      const tanggal_surat =
        cleanStr(b.tanggal_surat, 20) || new Date().toISOString().slice(0, 10);
      const tanggal_pelaksanaan = cleanStr(b.tanggal_pelaksanaan, 20) || null;
      const lokasi = cleanStr(b.lokasi, 200);
      const isi_undangan = cleanStr(b.isi_undangan, 4000);
      const lampiran_url = isSafeUrlOrPath(b.lampiran_url);
      const lampiran_nama = cleanStr(b.lampiran_nama, 150) || null;
      const status: StatusSurat =
        b.status === 'ditindaklanjuti' || b.status === 'selesai' ? b.status : 'baru';

      if (!nama_pengirim || !asal_organisasi || !perihal || !isi_undangan) {
        res.status(400).json({
          error: 'Nama pengirim, asal organisasi, perihal, dan isi undangan wajib diisi.',
        });
        return;
      }

      const created = await store.createSurat({
        nama_pengirim,
        asal_organisasi,
        perihal,
        tanggal_surat,
        tanggal_pelaksanaan,
        lokasi,
        isi_undangan,
        lampiran_url,
        lampiran_nama,
        status,
      });
      res.status(201).json(created);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  router.put('/surat/:id', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const b = req.body ?? {};
      const patch: Record<string, unknown> = {};
      if (b.nama_pengirim !== undefined) patch.nama_pengirim = cleanStr(b.nama_pengirim, 150);
      if (b.asal_organisasi !== undefined)
        patch.asal_organisasi = cleanStr(b.asal_organisasi, 150);
      if (b.perihal !== undefined) patch.perihal = cleanStr(b.perihal, 220);
      if (b.tanggal_surat !== undefined) patch.tanggal_surat = cleanStr(b.tanggal_surat, 20);
      if (b.tanggal_pelaksanaan !== undefined)
        patch.tanggal_pelaksanaan = cleanStr(b.tanggal_pelaksanaan, 20) || null;
      if (b.lokasi !== undefined) patch.lokasi = cleanStr(b.lokasi, 200);
      if (b.isi_undangan !== undefined) patch.isi_undangan = cleanStr(b.isi_undangan, 4000);
      if (b.lampiran_url !== undefined)
        patch.lampiran_url = b.lampiran_url ? isSafeUrlOrPath(b.lampiran_url) : null;
      if (b.lampiran_nama !== undefined)
        patch.lampiran_nama = cleanStr(b.lampiran_nama, 150) || null;
      if (b.status !== undefined)
        patch.status =
          b.status === 'ditindaklanjuti' || b.status === 'selesai' ? b.status : 'baru';

      const updated = await store.updateSurat(req.params.id, patch);
      if (!updated) {
        res.status(404).json({ error: 'Surat masuk tidak ditemukan.' });
        return;
      }
      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  router.delete(
    '/surat/:id',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const ok = await store.deleteSurat(req.params.id);
        if (!ok) {
          res.status(404).json({ error: 'Surat masuk tidak ditemukan.' });
          return;
        }
        res.json({ ok: true });
      } catch (err) {
        res.status(500).json({ error: (err as Error).message });
      }
    }
  );

  // ---- DASHBOARD ADMIN ----
  router.get(
    '/dashboard',
    requireAdminAuth,
    async (_req: AuthenticatedRequest, res: Response) => {
      try {
        const [kegiatan, pengumuman, pesan, surat] = await Promise.all([
          store.listKegiatan({ status: 'all' }),
          store.listPengumuman(false),
          store.listPesan(),
          store.listSurat(),
        ]);

        const akanDatang = kegiatan.filter((k) => k.status === 'akan_datang');
        const selesai = kegiatan.filter((k) => k.status === 'selesai');
        const pesanBelumDibaca = pesan.filter((m) => !m.sudah_dibaca).length;
        const suratBaru = surat.filter((s) => s.status === 'baru').length;

        res.json({
          storageMode: isSupabaseConfigured() ? 'supabase' : 'local',
          stats: {
            totalKegiatan: kegiatan.length,
            akanDatang: akanDatang.length,
            selesai: selesai.length,
            totalPengumuman: pengumuman.length,
            pengumumanPublished: pengumuman.filter((p) => p.status === 'published').length,
            totalPesan: pesan.length,
            pesanBelumDibaca,
            totalSurat: surat.length,
            suratBaru,
          },
          recentKegiatan: kegiatan.slice(0, 5),
          recentPesan: pesan.slice(0, 4),
          recentSurat: surat.slice(0, 4),
        });
      } catch (err) {
        res.status(500).json({ error: (err as Error).message });
      }
    }
  );

  // ---- FILE UPLOAD (Images & PDF for Surat Masuk) ----
  router.post('/upload', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const dataUrlOrBase64 =
        typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
      const folder = cleanStr(req.body?.folder, 40) || 'general';
      const allowedFolders = ['kegiatan', 'dokumentasi', 'pengumuman', 'surat', 'general'];
      if (!allowedFolders.includes(folder)) {
        res.status(400).json({ error: 'Folder tujuan upload tidak valid.' });
        return;
      }

      const match = /^data:([a-zA-Z0-9/+.-]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrlOrBase64);
      if (!match) {
        res.status(400).json({ error: 'Format file upload tidak valid.' });
        return;
      }

      const mimeType = match[1].toLowerCase();
      const base64Data = match[2];

      const allowedMimes: Record<string, string> = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp',
      };
      if (folder === 'surat') {
        allowedMimes['application/pdf'] = 'pdf';
      }

      const ext = allowedMimes[mimeType];
      if (!ext) {
        res.status(400).json({
          error:
            folder === 'surat'
              ? 'Hanya file JPG, PNG, WebP, atau PDF yang diizinkan untuk lampiran surat.'
              : 'Hanya gambar JPG, PNG, atau WebP yang diizinkan.',
        });
        return;
      }

      const buffer = Buffer.from(base64Data, 'base64');
      if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
        res.status(400).json({ error: 'Ukuran file maksimal 5 MB.' });
        return;
      }

      if (!validateMagicBytes(buffer, mimeType)) {
        res.status(400).json({ error: 'Isi file tidak cocok dengan tipe file yang dikirim.' });
        return;
      }

      const url = await store.uploadFile(buffer, mimeType, ext, folder);
      res.status(201).json({ url });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // ---- EXPORT PROJECT ZIP (Single root folder SIAGA-IPNU-IPPNU-PAGERWESI/) ----
  router.get(
    '/export-project',
    requireAdminAuth,
    async (_req: AuthenticatedRequest, res: Response) => {
      try {
        const rootDir = process.cwd();
        const zip = new JSZip();
        const folderRoot = zip.folder('SIAGA-IPNU-IPPNU-PAGERWESI');
        if (!folderRoot) {
          res.status(500).json({ error: 'Gagal menyiapkan arsip proyek.' });
          return;
        }

        const skipDirs = new Set(['node_modules', 'dist', '.git', '.vercel', 'build']);
        const skipFiles = new Set(['local-db.json', '.env', '.env.local']);

        const addDirToZip = (dirPath: string, zipFolder: JSZip, relPath: string) => {
          const entries = fs.readdirSync(dirPath, { withFileTypes: true });
          for (const entry of entries) {
            if (skipDirs.has(entry.name)) continue;
            if (entry.name.startsWith('.env') && entry.name !== '.env.example') continue;
            if (skipFiles.has(entry.name)) continue;

            const fullPath = path.join(dirPath, entry.name);
            const entryRel = relPath ? `${relPath}/${entry.name}` : entry.name;

            // Skip user uploaded runtime files & screenshots
            if (entryRel.startsWith('public/uploads/') && entry.name !== '.gitkeep') continue;
            if (entryRel.startsWith('public/assets/aistudio')) continue;

            if (entry.isDirectory()) {
              const sub = zipFolder.folder(entry.name);
              if (sub) addDirToZip(fullPath, sub, entryRel);
            } else if (entry.isFile()) {
              zipFolder.file(entry.name, fs.readFileSync(fullPath));
            }
          }
        };

        addDirToZip(rootDir, folderRoot, '');

        const zipBuffer = await zip.generateAsync({
          type: 'nodebuffer',
          compression: 'DEFLATE',
          compressionOptions: { level: 6 },
        });

        res.setHeader('Content-Type', 'application/zip');
        res.setHeader(
          'Content-Disposition',
          'attachment; filename="SIAGA-IPNU-IPPNU-PAGERWESI.zip"'
        );
        res.send(zipBuffer);
      } catch (err) {
        res.status(500).json({ error: (err as Error).message });
      }
    }
  );

  return router;
}
