import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createSeedDatabase } from './seed.js';
import type {
  AdminAccount,
  DokumentasiItem,
  KegiatanItem,
  LocalDatabaseSchema,
  PengaturanSitus,
  PengumumanItem,
  PesanMasukItem,
  SuratMasukItem,
} from './types';

const DB_DIR = path.resolve(process.cwd(), 'database');
const LOCAL_DB_PATH = process.env.VERCEL
  ? path.join('/tmp', 'siaga-local-db.json')
  : path.join(DB_DIR, 'local-db.json');

const UPLOADS_DIR = process.env.VERCEL
  ? path.join('/tmp', 'siaga-uploads')
  : path.resolve(process.cwd(), 'public', 'uploads');

function getSupabaseClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

function readLocalDb(): LocalDatabaseSchema {
  try {
    if (!fs.existsSync(LOCAL_DB_PATH)) {
      const seeded = createSeedDatabase();
      writeLocalDb(seeded);
      return seeded;
    }
    const raw = fs.readFileSync(LOCAL_DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as LocalDatabaseSchema;
    return parsed;
  } catch {
    const seeded = createSeedDatabase();
    writeLocalDb(seeded);
    return seeded;
  }
}

function writeLocalDb(data: LocalDatabaseSchema): void {
  const dir = path.dirname(LOCAL_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export const store = {
  // ---- ADMINS ----
  async countAdmins(): Promise<number> {
    const sb = getSupabaseClient();
    if (sb) {
      const { count, error } = await sb
        .from('admins')
        .select('id', { count: 'exact', head: true });
      if (error) throw new Error(error.message);
      return count ?? 0;
    }
    return readLocalDb().admins.length;
  },

  async findAdminByUsername(username: string): Promise<AdminAccount | null> {
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('admins')
        .select('*')
        .eq('username', username)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data as AdminAccount | null;
    }
    const db = readLocalDb();
    return db.admins.find((a) => a.username === username) ?? null;
  },

  async findAdminById(id: string): Promise<AdminAccount | null> {
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('admins')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data as AdminAccount | null;
    }
    const db = readLocalDb();
    return db.admins.find((a) => a.id === id) ?? null;
  },

  async createAdmin(input: {
    username: string;
    nama_lengkap: string;
    jabatan: string;
    password_hash: string;
  }): Promise<AdminAccount> {
    const now = new Date().toISOString();
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('admins')
        .insert({
          username: input.username,
          nama_lengkap: input.nama_lengkap,
          jabatan: input.jabatan,
          password_hash: input.password_hash,
          created_at: now,
          updated_at: now,
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as AdminAccount;
    }
    const db = readLocalDb();
    const admin: AdminAccount = {
      id: crypto.randomUUID(),
      username: input.username,
      nama_lengkap: input.nama_lengkap,
      jabatan: input.jabatan,
      password_hash: input.password_hash,
      created_at: now,
      updated_at: now,
    };
    db.admins.push(admin);
    writeLocalDb(db);
    return admin;
  },

  async updateAdmin(
    id: string,
    patch: Partial<Pick<AdminAccount, 'username' | 'nama_lengkap' | 'jabatan' | 'password_hash'>>
  ): Promise<AdminAccount | null> {
    const now = new Date().toISOString();
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('admins')
        .update({ ...patch, updated_at: now })
        .eq('id', id)
        .select()
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data as AdminAccount | null;
    }
    const db = readLocalDb();
    const idx = db.admins.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    db.admins[idx] = { ...db.admins[idx], ...patch, updated_at: now };
    writeLocalDb(db);
    return db.admins[idx];
  },

  // ---- KEGIATAN & DOKUMENTASI ----
  async listKegiatan(filters?: {
    status?: string;
    sumber?: string;
    kategori?: string;
    q?: string;
  }): Promise<KegiatanItem[]> {
    const sb = getSupabaseClient();
    let rows: KegiatanItem[] = [];
    let docs: DokumentasiItem[] = [];

    if (sb) {
      let query = sb.from('kegiatan').select('*');
      if (filters?.status && filters.status !== 'all') {
        query = query.eq('status', filters.status);
      }
      if (filters?.sumber && filters.sumber !== 'all') {
        query = query.eq('sumber_kegiatan', filters.sumber);
      }
      if (filters?.kategori && filters.kategori !== 'all') {
        query = query.eq('kategori', filters.kategori);
      }
      const { data, error } = await query.order('tanggal_pelaksanaan', {
        ascending: filters?.status === 'akan_datang',
      });
      if (error) throw new Error(error.message);
      rows = (data ?? []) as KegiatanItem[];

      const { data: docData, error: docErr } = await sb
        .from('dokumentasi')
        .select('*')
        .order('urutan', { ascending: true });
      if (docErr) throw new Error(docErr.message);
      docs = (docData ?? []) as DokumentasiItem[];
    } else {
      const db = readLocalDb();
      rows = [...db.kegiatan];
      docs = [...db.dokumentasi];
      if (filters?.status && filters.status !== 'all') {
        rows = rows.filter((k) => k.status === filters.status);
      }
      if (filters?.sumber && filters.sumber !== 'all') {
        rows = rows.filter((k) => k.sumber_kegiatan === filters.sumber);
      }
      if (filters?.kategori && filters.kategori !== 'all') {
        rows = rows.filter((k) => k.kategori === filters.kategori);
      }
      rows.sort((a, b) =>
        filters?.status === 'akan_datang'
          ? a.tanggal_pelaksanaan.localeCompare(b.tanggal_pelaksanaan)
          : b.tanggal_pelaksanaan.localeCompare(a.tanggal_pelaksanaan)
      );
    }

    if (filters?.q) {
      const term = filters.q.toLowerCase();
      rows = rows.filter(
        (k) =>
          k.judul.toLowerCase().includes(term) ||
          k.lokasi.toLowerCase().includes(term) ||
          k.penyelenggara.toLowerCase().includes(term) ||
          k.deskripsi.toLowerCase().includes(term)
      );
    }

    return rows.map((k) => ({
      ...k,
      dokumentasi: docs
        .filter((d) => d.kegiatan_id === k.id)
        .sort((a, b) => a.urutan - b.urutan),
    }));
  },

  async getKegiatanById(id: string): Promise<KegiatanItem | null> {
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('kegiatan')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error) throw new Error(error.message);
      if (!data) return null;
      const { data: docs, error: docErr } = await sb
        .from('dokumentasi')
        .select('*')
        .eq('kegiatan_id', id)
        .order('urutan', { ascending: true });
      if (docErr) throw new Error(docErr.message);
      return { ...(data as KegiatanItem), dokumentasi: (docs ?? []) as DokumentasiItem[] };
    }
    const db = readLocalDb();
    const item = db.kegiatan.find((k) => k.id === id);
    if (!item) return null;
    const dokumentasi = db.dokumentasi
      .filter((d) => d.kegiatan_id === id)
      .sort((a, b) => a.urutan - b.urutan);
    return { ...item, dokumentasi };
  },

  async createKegiatan(
    input: Omit<KegiatanItem, 'id' | 'created_at' | 'updated_at' | 'dokumentasi'>
  ): Promise<KegiatanItem> {
    const now = new Date().toISOString();
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('kegiatan')
        .insert({ ...input, created_at: now, updated_at: now })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return { ...(data as KegiatanItem), dokumentasi: [] };
    }
    const db = readLocalDb();
    const created: KegiatanItem = {
      ...input,
      id: `keg-${crypto.randomUUID().slice(0, 8)}`,
      created_at: now,
      updated_at: now,
    };
    db.kegiatan.unshift(created);
    writeLocalDb(db);
    return { ...created, dokumentasi: [] };
  },

  async updateKegiatan(
    id: string,
    patch: Partial<Omit<KegiatanItem, 'id' | 'created_at' | 'updated_at' | 'dokumentasi'>>
  ): Promise<KegiatanItem | null> {
    const now = new Date().toISOString();
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('kegiatan')
        .update({ ...patch, updated_at: now })
        .eq('id', id)
        .select()
        .maybeSingle();
      if (error) throw new Error(error.message);
      if (!data) return null;
      return this.getKegiatanById(id);
    }
    const db = readLocalDb();
    const idx = db.kegiatan.findIndex((k) => k.id === id);
    if (idx === -1) return null;
    db.kegiatan[idx] = { ...db.kegiatan[idx], ...patch, updated_at: now };
    writeLocalDb(db);
    return this.getKegiatanById(id);
  },

  async deleteKegiatan(id: string): Promise<boolean> {
    const sb = getSupabaseClient();
    if (sb) {
      const { error } = await sb.from('kegiatan').delete().eq('id', id);
      if (error) throw new Error(error.message);
      return true;
    }
    const db = readLocalDb();
    const prevLen = db.kegiatan.length;
    db.kegiatan = db.kegiatan.filter((k) => k.id !== id);
    db.dokumentasi = db.dokumentasi.filter((d) => d.kegiatan_id !== id);
    writeLocalDb(db);
    return db.kegiatan.length < prevLen;
  },

  async addDokumentasi(
    kegiatanId: string,
    items: Array<{ foto_url: string; keterangan?: string }>
  ): Promise<DokumentasiItem[]> {
    const now = new Date().toISOString();
    const sb = getSupabaseClient();
    if (sb) {
      const { data: existing } = await sb
        .from('dokumentasi')
        .select('urutan')
        .eq('kegiatan_id', kegiatanId);
      const maxUrutan = (existing ?? []).reduce(
        (max, r) => Math.max(max, Number(r.urutan) || 0),
        0
      );
      const rows = items.map((item, idx) => ({
        kegiatan_id: kegiatanId,
        foto_url: item.foto_url,
        keterangan: item.keterangan ?? '',
        urutan: maxUrutan + idx + 1,
        created_at: now,
      }));
      const { data, error } = await sb.from('dokumentasi').insert(rows).select();
      if (error) throw new Error(error.message);
      return (data ?? []) as DokumentasiItem[];
    }
    const db = readLocalDb();
    const maxUrutan = db.dokumentasi
      .filter((d) => d.kegiatan_id === kegiatanId)
      .reduce((max, d) => Math.max(max, d.urutan), 0);
    const created: DokumentasiItem[] = items.map((item, idx) => ({
      id: `dok-${crypto.randomUUID().slice(0, 8)}`,
      kegiatan_id: kegiatanId,
      foto_url: item.foto_url,
      keterangan: item.keterangan ?? '',
      urutan: maxUrutan + idx + 1,
      created_at: now,
    }));
    db.dokumentasi.push(...created);
    writeLocalDb(db);
    return created;
  },

  async deleteDokumentasi(id: string): Promise<boolean> {
    const sb = getSupabaseClient();
    if (sb) {
      const { error } = await sb.from('dokumentasi').delete().eq('id', id);
      if (error) throw new Error(error.message);
      return true;
    }
    const db = readLocalDb();
    const prevLen = db.dokumentasi.length;
    db.dokumentasi = db.dokumentasi.filter((d) => d.id !== id);
    writeLocalDb(db);
    return db.dokumentasi.length < prevLen;
  },

  // ---- PENGUMUMAN ----
  async listPengumuman(onlyPublished: boolean): Promise<PengumumanItem[]> {
    const sb = getSupabaseClient();
    if (sb) {
      let query = sb.from('pengumuman').select('*');
      if (onlyPublished) query = query.eq('status', 'published');
      const { data, error } = await query.order('tanggal_publikasi', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []) as PengumumanItem[];
    }
    const db = readLocalDb();
    let list = [...db.pengumuman];
    if (onlyPublished) list = list.filter((p) => p.status === 'published');
    list.sort((a, b) => b.tanggal_publikasi.localeCompare(a.tanggal_publikasi));
    return list;
  },

  async createPengumuman(
    input: Omit<PengumumanItem, 'id' | 'created_at' | 'updated_at'>
  ): Promise<PengumumanItem> {
    const now = new Date().toISOString();
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('pengumuman')
        .insert({ ...input, created_at: now, updated_at: now })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as PengumumanItem;
    }
    const db = readLocalDb();
    const created: PengumumanItem = {
      ...input,
      id: `peng-${crypto.randomUUID().slice(0, 8)}`,
      created_at: now,
      updated_at: now,
    };
    db.pengumuman.unshift(created);
    writeLocalDb(db);
    return created;
  },

  async updatePengumuman(
    id: string,
    patch: Partial<Omit<PengumumanItem, 'id' | 'created_at' | 'updated_at'>>
  ): Promise<PengumumanItem | null> {
    const now = new Date().toISOString();
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('pengumuman')
        .update({ ...patch, updated_at: now })
        .eq('id', id)
        .select()
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data as PengumumanItem | null;
    }
    const db = readLocalDb();
    const idx = db.pengumuman.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    db.pengumuman[idx] = { ...db.pengumuman[idx], ...patch, updated_at: now };
    writeLocalDb(db);
    return db.pengumuman[idx];
  },

  async deletePengumuman(id: string): Promise<boolean> {
    const sb = getSupabaseClient();
    if (sb) {
      const { error } = await sb.from('pengumuman').delete().eq('id', id);
      if (error) throw new Error(error.message);
      return true;
    }
    const db = readLocalDb();
    const prevLen = db.pengumuman.length;
    db.pengumuman = db.pengumuman.filter((p) => p.id !== id);
    writeLocalDb(db);
    return db.pengumuman.length < prevLen;
  },

  // ---- PESAN MASUK ----
  async listPesan(): Promise<PesanMasukItem[]> {
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('pesan_masuk')
        .select('*')
        .order('tanggal_kirim', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []) as PesanMasukItem[];
    }
    const db = readLocalDb();
    return [...db.pesan_masuk].sort((a, b) =>
      b.tanggal_kirim.localeCompare(a.tanggal_kirim)
    );
  },

  async createPesan(
    input: Omit<PesanMasukItem, 'id' | 'tanggal_kirim' | 'sudah_dibaca' | 'created_at'>
  ): Promise<PesanMasukItem> {
    const now = new Date().toISOString();
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('pesan_masuk')
        .insert({ ...input, tanggal_kirim: now, sudah_dibaca: false, created_at: now })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as PesanMasukItem;
    }
    const db = readLocalDb();
    const created: PesanMasukItem = {
      ...input,
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      tanggal_kirim: now,
      sudah_dibaca: false,
      created_at: now,
    };
    db.pesan_masuk.unshift(created);
    writeLocalDb(db);
    return created;
  },

  async updatePesanRead(id: string, sudah_dibaca: boolean): Promise<PesanMasukItem | null> {
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('pesan_masuk')
        .update({ sudah_dibaca })
        .eq('id', id)
        .select()
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data as PesanMasukItem | null;
    }
    const db = readLocalDb();
    const idx = db.pesan_masuk.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    db.pesan_masuk[idx] = { ...db.pesan_masuk[idx], sudah_dibaca };
    writeLocalDb(db);
    return db.pesan_masuk[idx];
  },

  async deletePesan(id: string): Promise<boolean> {
    const sb = getSupabaseClient();
    if (sb) {
      const { error } = await sb.from('pesan_masuk').delete().eq('id', id);
      if (error) throw new Error(error.message);
      return true;
    }
    const db = readLocalDb();
    const prevLen = db.pesan_masuk.length;
    db.pesan_masuk = db.pesan_masuk.filter((m) => m.id !== id);
    writeLocalDb(db);
    return db.pesan_masuk.length < prevLen;
  },

  // ---- SURAT MASUK / UNDANGAN ----
  async listSurat(): Promise<SuratMasukItem[]> {
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('surat_masuk')
        .select('*')
        .order('tanggal_surat', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []) as SuratMasukItem[];
    }
    const db = readLocalDb();
    return [...db.surat_masuk].sort((a, b) =>
      b.tanggal_surat.localeCompare(a.tanggal_surat)
    );
  },

  async createSurat(
    input: Omit<SuratMasukItem, 'id' | 'created_at' | 'updated_at'>
  ): Promise<SuratMasukItem> {
    const now = new Date().toISOString();
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('surat_masuk')
        .insert({ ...input, created_at: now, updated_at: now })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as SuratMasukItem;
    }
    const db = readLocalDb();
    const created: SuratMasukItem = {
      ...input,
      id: `srt-${crypto.randomUUID().slice(0, 8)}`,
      created_at: now,
      updated_at: now,
    };
    db.surat_masuk.unshift(created);
    writeLocalDb(db);
    return created;
  },

  async updateSurat(
    id: string,
    patch: Partial<Omit<SuratMasukItem, 'id' | 'created_at' | 'updated_at'>>
  ): Promise<SuratMasukItem | null> {
    const now = new Date().toISOString();
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('surat_masuk')
        .update({ ...patch, updated_at: now })
        .eq('id', id)
        .select()
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data as SuratMasukItem | null;
    }
    const db = readLocalDb();
    const idx = db.surat_masuk.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    db.surat_masuk[idx] = { ...db.surat_masuk[idx], ...patch, updated_at: now };
    writeLocalDb(db);
    return db.surat_masuk[idx];
  },

  async deleteSurat(id: string): Promise<boolean> {
    const sb = getSupabaseClient();
    if (sb) {
      const { error } = await sb.from('surat_masuk').delete().eq('id', id);
      if (error) throw new Error(error.message);
      return true;
    }
    const db = readLocalDb();
    const prevLen = db.surat_masuk.length;
    db.surat_masuk = db.surat_masuk.filter((s) => s.id !== id);
    writeLocalDb(db);
    return db.surat_masuk.length < prevLen;
  },

  // ---- PENGATURAN SITUS ----
  async getPengaturan(): Promise<PengaturanSitus> {
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('pengaturan_situs')
        .select('*')
        .eq('id', 'default')
        .maybeSingle();
      if (error) throw new Error(error.message);
      if (data) return data as PengaturanSitus;
      const fallback = createSeedDatabase().pengaturan_situs;
      await sb.from('pengaturan_situs').upsert(fallback);
      return fallback;
    }
    return readLocalDb().pengaturan_situs;
  },

  async updatePengaturan(
    patch: Partial<Omit<PengaturanSitus, 'id' | 'updated_at'>>
  ): Promise<PengaturanSitus> {
    const now = new Date().toISOString();
    const sb = getSupabaseClient();
    if (sb) {
      const current = await this.getPengaturan();
      const updated = { ...current, ...patch, id: 'default', updated_at: now };
      const { data, error } = await sb
        .from('pengaturan_situs')
        .upsert(updated)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as PengaturanSitus;
    }
    const db = readLocalDb();
    db.pengaturan_situs = { ...db.pengaturan_situs, ...patch, updated_at: now };
    writeLocalDb(db);
    return db.pengaturan_situs;
  },

  // ---- MEDIA UPLOAD ----
  async uploadFile(
    buffer: Buffer,
    mimeType: string,
    ext: string,
    folder: string
  ): Promise<string> {
    const safeExt = ext.replace(/[^a-z0-9]/gi, '').toLowerCase();
    const safeFolder = folder.replace(/[^a-z0-9_-]/gi, '').toLowerCase() || 'general';
    const fileName = `${crypto.randomUUID()}.${safeExt}`;

    const sb = getSupabaseClient();
    if (sb) {
      const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || 'siaga-media';
      const storagePath = `${safeFolder}/${fileName}`;
      const { error } = await sb.storage.from(bucket).upload(storagePath, buffer, {
        contentType: mimeType,
        upsert: false,
      });
      if (error) throw new Error(`Gagal mengunggah ke Supabase Storage: ${error.message}`);
      const { data } = sb.storage.from(bucket).getPublicUrl(storagePath);
      return data.publicUrl;
    }

    // Local filesystem upload with strict path confinement
    const targetDir = path.resolve(UPLOADS_DIR, safeFolder);
    if (!targetDir.startsWith(UPLOADS_DIR + path.sep) && targetDir !== UPLOADS_DIR) {
      throw new Error('Lokasi penyimpanan tidak valid.');
    }
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    const resolvedFile = path.resolve(targetDir, fileName);
    if (!resolvedFile.startsWith(targetDir + path.sep)) {
      throw new Error('Nama file tidak valid.');
    }
    fs.writeFileSync(resolvedFile, buffer);
    return `/uploads/${safeFolder}/${fileName}`;
  },
};

export function getUploadsBaseDir(): string {
  return UPLOADS_DIR;
}
