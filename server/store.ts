/**
 * ============================================================================
 * PORTABLE DATA STORE (Supabase HTTPS PostgREST + Local Dev Memory Fallback)
 * ============================================================================
 * - Produksi (Vercel & Cloudflare Pages): menggunakan HTTPS fetch murni ke
 *   Supabase REST API & Storage API (100% kompatibel Node.js & Workers).
 * - Pengembangan Lokal (npm run dev tanpa Supabase): otomatis memakai store
 *   memori lokal agar seluruh alur login, kriptografi, CRUD, dan backup bisa
 *   langsung diuji tanpa setup eksternal.
 */

import {
  BASE_UMKM_SEED,
  DEFAULT_FALLBACK_BY_KATEGORI,
  type FallbackTema,
  type KategoriId,
  type NamaDusun,
  type ProdukItem,
  type UmkmItem,
} from '../src/data/umkmShared.ts';
import { decryptAesGcm, encryptAesGcm, hashPassword } from './crypto.ts';
import type {
  AdminRole,
  AdminUmkmRecord,
  AdminUserPublic,
  AdminUserRecord,
  AuditLogEntry,
  ServerEnv,
} from './types.ts';

export type StorageMode = 'supabase' | 'local-dev' | 'unconfigured-prod';

const DEFAULT_DEV_AUTH_SECRET = 'local-dev-only-umkm-jahiang-kkn130-secret-key';

export function resolveStorageMode(env: ServerEnv): StorageMode {
  const hasSupabase = Boolean(
    env.SUPABASE_URL?.trim() && env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
  if (hasSupabase) {
    return 'supabase';
  }
  const isProdPlatform = Boolean(
    env.VERCEL || env.CF_PAGES || env.NODE_ENV === 'production'
  );
  return isProdPlatform ? 'unconfigured-prod' : 'local-dev';
}

export function resolveAuthSecret(env: ServerEnv): string {
  const configured = env.AUTH_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (resolveStorageMode(env) === 'local-dev') {
    return DEFAULT_DEV_AUTH_SECRET;
  }
  throw new Error(
    'Environment variable AUTH_SECRET (minimal 16 karakter) wajib diisi di produksi.'
  );
}

export function resolveEncryptionSecret(env: ServerEnv): string {
  const dataKey = env.DATA_ENCRYPTION_KEY?.trim();
  if (dataKey && dataKey.length >= 16) {
    return dataKey;
  }
  return resolveAuthSecret(env);
}

// ============================================================================
// Pemetaan Baris Database Postgres <-> Objek TypeScript
// ============================================================================

interface DbUmkmRow {
  id: string;
  nama_usaha: string;
  kategori: KategoriId;
  dusun: NamaDusun;
  unggulan: boolean;
  foto: string;
  fallback_tema: FallbackTema;
  deskripsi_singkat: string;
  cerita_usaha: string;
  nama_pemilik: string;
  alamat_lengkap: string;
  jam_operasional: string;
  kisaran_harga: string;
  produk_unggulan: ProdukItem[];
  whatsapp: string;
  shopee_url?: string | null;
  tiktok_shop_url?: string | null;
  google_maps_url: string;
  tahun_berdiri?: string | null;
  is_published: boolean;
  urutan: number;
  catatan_internal_enc?: string | null;
  created_at: string;
  updated_at: string;
  updated_by?: string | null;
}

interface DbAdminUserRow {
  id: string;
  username: string;
  display_name: string;
  password_hash: string;
  role: AdminRole;
  is_active: boolean;
  contact_enc?: string | null;
  created_at: string;
  last_login_at?: string | null;
}

interface DbAuditLogRow {
  id: number;
  created_at: string;
  actor_username: string;
  action: string;
  target_id?: string | null;
  summary: string;
  payload_sha256: string;
}

interface DbLoginAttemptRow {
  attempt_key: string;
  fail_count: number;
  first_failed_at: string;
  locked_until?: string | null;
}

function rowToPublicUmkm(row: DbUmkmRow): UmkmItem {
  return {
    id: row.id,
    namaUsaha: row.nama_usaha,
    kategori: row.kategori,
    dusun: row.dusun,
    unggulan: Boolean(row.unggulan),
    foto: row.foto || '',
    fallbackTema:
      row.fallback_tema || DEFAULT_FALLBACK_BY_KATEGORI[row.kategori],
    deskripsiSingkat: row.deskripsi_singkat,
    ceritaUsaha: row.cerita_usaha,
    namaPemilik: row.nama_pemilik,
    alamatLengkap: row.alamat_lengkap,
    jamOperasional: row.jam_operasional,
    kisaranHarga: row.kisaran_harga,
    produkUnggulan: Array.isArray(row.produk_unggulan)
      ? row.produk_unggulan
      : [],
    whatsapp: row.whatsapp,
    shopeeUrl: row.shopee_url || undefined,
    tiktokShopUrl: row.tiktok_shop_url || undefined,
    googleMapsUrl: row.google_maps_url,
    tahunBerdiri: row.tahun_berdiri || undefined,
  };
}

async function rowToAdminUmkm(
  row: DbUmkmRow,
  encSecret: string
): Promise<AdminUmkmRecord> {
  let catatanInternal: string | undefined;
  if (row.catatan_internal_enc) {
    try {
      catatanInternal = await decryptAesGcm(
        row.catatan_internal_enc,
        encSecret,
        `umkm-note:${row.id}`
      );
    } catch {
      catatanInternal = '[Gagal mendekripsi catatan: kunci enkripsi berbeda]';
    }
  }

  return {
    ...rowToPublicUmkm(row),
    isPublished: Boolean(row.is_published),
    urutan: Number(row.urutan ?? 100),
    catatanInternal,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    updatedBy: row.updated_by || undefined,
  };
}

// ============================================================================
// Local Dev Store (Khusus `npm run dev` sebelum Supabase dihubungkan)
// ============================================================================

interface LocalDevDatabase {
  initialized: boolean;
  umkm: Map<string, DbUmkmRow>;
  users: Map<string, DbAdminUserRow>;
  auditLogs: DbAuditLogRow[];
  loginAttempts: Map<string, DbLoginAttemptRow>;
  nextAuditId: number;
}

const localDb: LocalDevDatabase = {
  initialized: false,
  umkm: new Map(),
  users: new Map(),
  auditLogs: [],
  loginAttempts: new Map(),
  nextAuditId: 1,
};

async function ensureLocalDevInitialized(env: ServerEnv): Promise<void> {
  if (localDb.initialized) return;
  localDb.initialized = true;

  const nowIso = new Date().toISOString();
  BASE_UMKM_SEED.forEach((item, index) => {
    localDb.umkm.set(item.id, {
      id: item.id,
      nama_usaha: item.namaUsaha,
      kategori: item.kategori,
      dusun: item.dusun,
      unggulan: Boolean(item.unggulan),
      foto: item.foto || '',
      fallback_tema: item.fallbackTema,
      deskripsi_singkat: item.deskripsiSingkat,
      cerita_usaha: item.ceritaUsaha,
      nama_pemilik: item.namaPemilik,
      alamat_lengkap: item.alamatLengkap,
      jam_operasional: item.jamOperasional,
      kisaran_harga: item.kisaranHarga,
      produk_unggulan: item.produkUnggulan,
      whatsapp: item.whatsapp,
      shopee_url: item.shopeeUrl ?? null,
      tiktok_shop_url: item.tiktokShopUrl ?? null,
      google_maps_url: item.googleMapsUrl,
      tahun_berdiri: item.tahunBerdiri ?? null,
      is_published: true,
      urutan: (index + 1) * 10,
      catatan_internal_enc: null,
      created_at: nowIso,
      updated_at: nowIso,
      updated_by: 'system-seed',
    });
  });

  const initUser = env.ADMIN_INITIAL_USERNAME?.trim() || 'admin';
  const initPass = env.ADMIN_INITIAL_PASSWORD?.trim() || 'Jahiang130!';
  const pwHash = await hashPassword(initPass);
  const id = crypto.randomUUID();
  localDb.users.set(id, {
    id,
    username: initUser.toLowerCase(),
    display_name: 'Admin Desa Jahiang (Dev)',
    password_hash: pwHash,
    role: 'super_admin',
    is_active: true,
    contact_enc: null,
    created_at: nowIso,
    last_login_at: null,
  });
}

// ============================================================================
// Klien HTTP PostgREST Supabase Ringan (Zero-SDK)
// ============================================================================

async function supabaseFetch<T>(
  env: ServerEnv,
  pathAndQuery: string,
  init: RequestInit = {}
): Promise<T> {
  const baseUrl = env.SUPABASE_URL!.trim().replace(/\/+$/, '');
  const key = env.SUPABASE_SERVICE_ROLE_KEY!.trim();
  const headers = new Headers(init.headers);
  headers.set('apikey', key);
  headers.set('Authorization', `Bearer ${key}`);
  if (!headers.has('Content-Type') && init.body && typeof init.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${baseUrl}${pathAndQuery}`, {
    ...init,
    headers,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`Supabase API error (${res.status}): ${errText}`);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

// ============================================================================
// Operasi Data Publik & Admin
// ============================================================================

export async function listPublicUmkm(
  env: ServerEnv
): Promise<{ items: UmkmItem[]; isSampleFallback: boolean }> {
  const mode = resolveStorageMode(env);
  if (mode === 'unconfigured-prod') {
    return { items: BASE_UMKM_SEED, isSampleFallback: true };
  }

  if (mode === 'local-dev') {
    await ensureLocalDevInitialized(env);
    const rows = Array.from(localDb.umkm.values())
      .filter((r) => r.is_published)
      .sort((a, b) => a.urutan - b.urutan || b.created_at.localeCompare(a.created_at));
    return { items: rows.map(rowToPublicUmkm), isSampleFallback: false };
  }

  const rows = await supabaseFetch<DbUmkmRow[]>(
    env,
    '/rest/v1/umkm?is_published=eq.true&order=urutan.asc,created_at.desc'
  );
  return { items: rows.map(rowToPublicUmkm), isSampleFallback: false };
}

export async function listAdminUmkm(env: ServerEnv): Promise<AdminUmkmRecord[]> {
  const mode = resolveStorageMode(env);
  const encSecret = resolveEncryptionSecret(env);

  if (mode === 'local-dev') {
    await ensureLocalDevInitialized(env);
    const rows = Array.from(localDb.umkm.values()).sort(
      (a, b) => a.urutan - b.urutan || b.created_at.localeCompare(a.created_at)
    );
    return Promise.all(rows.map((r) => rowToAdminUmkm(r, encSecret)));
  }

  const rows = await supabaseFetch<DbUmkmRow[]>(
    env,
    '/rest/v1/umkm?order=urutan.asc,created_at.desc'
  );
  return Promise.all(rows.map((r) => rowToAdminUmkm(r, encSecret)));
}

export async function upsertUmkmRecord(
  env: ServerEnv,
  record: Omit<AdminUmkmRecord, 'createdAt' | 'updatedAt'>,
  actorUsername: string
): Promise<AdminUmkmRecord> {
  const mode = resolveStorageMode(env);
  const encSecret = resolveEncryptionSecret(env);
  const nowIso = new Date().toISOString();

  const noteEnc =
    record.catatanInternal && record.catatanInternal.trim().length > 0
      ? await encryptAesGcm(
          record.catatanInternal.trim(),
          encSecret,
          `umkm-note:${record.id}`
        )
      : null;

  const rowPayload = {
    id: record.id,
    nama_usaha: record.namaUsaha,
    kategori: record.kategori,
    dusun: record.dusun,
    unggulan: Boolean(record.unggulan),
    foto: record.foto || '',
    fallback_tema: record.fallbackTema,
    deskripsi_singkat: record.deskripsiSingkat,
    cerita_usaha: record.ceritaUsaha,
    nama_pemilik: record.namaPemilik,
    alamat_lengkap: record.alamatLengkap,
    jam_operasional: record.jamOperasional,
    kisaran_harga: record.kisaranHarga,
    produk_unggulan: record.produkUnggulan,
    whatsapp: record.whatsapp,
    shopee_url: record.shopeeUrl || null,
    tiktok_shop_url: record.tiktokShopUrl || null,
    google_maps_url: record.googleMapsUrl,
    tahun_berdiri: record.tahunBerdiri || null,
    is_published: record.isPublished,
    urutan: record.urutan,
    catatan_internal_enc: noteEnc,
    updated_at: nowIso,
    updated_by: actorUsername,
  };

  if (mode === 'local-dev') {
    await ensureLocalDevInitialized(env);
    const existing = localDb.umkm.get(record.id);
    const saved: DbUmkmRow = {
      ...rowPayload,
      created_at: existing?.created_at ?? nowIso,
    };
    localDb.umkm.set(record.id, saved);
    return rowToAdminUmkm(saved, encSecret);
  }

  const rows = await supabaseFetch<DbUmkmRow[]>(
    env,
    '/rest/v1/umkm?on_conflict=id',
    {
      method: 'POST',
      headers: {
        Prefer: 'resolution=merge-duplicates,return=representation',
      },
      body: JSON.stringify(rowPayload),
    }
  );
  return rowToAdminUmkm(rows[0], encSecret);
}

export async function deleteUmkmRecord(
  env: ServerEnv,
  id: string
): Promise<boolean> {
  const mode = resolveStorageMode(env);
  if (mode === 'local-dev') {
    await ensureLocalDevInitialized(env);
    return localDb.umkm.delete(id);
  }

  const deleted = await supabaseFetch<DbUmkmRow[]>(
    env,
    `/rest/v1/umkm?id=eq.${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      headers: { Prefer: 'return=representation' },
    }
  );
  return deleted.length > 0;
}

// ============================================================================
// Manajemen Akun Admin & Bootstrap Akun Pertama
// ============================================================================

async function ensureBootstrapSuperAdmin(env: ServerEnv): Promise<void> {
  const mode = resolveStorageMode(env);
  if (mode === 'local-dev') {
    await ensureLocalDevInitialized(env);
    return;
  }
  if (mode !== 'supabase') return;

  const existing = await supabaseFetch<Array<{ id: string }>>(
    env,
    '/rest/v1/admin_users?select=id&limit=1'
  );
  if (existing.length > 0) return;

  const initUser = env.ADMIN_INITIAL_USERNAME?.trim().toLowerCase();
  const initPass = env.ADMIN_INITIAL_PASSWORD?.trim();
  if (!initUser || !initPass || initPass.length < 8) {
    return;
  }

  const passwordHash = await hashPassword(initPass);
  await supabaseFetch(env, '/rest/v1/admin_users?on_conflict=username', {
    method: 'POST',
    headers: { Prefer: 'resolution=ignore-duplicates' },
    body: JSON.stringify({
      username: initUser,
      display_name: 'Super Admin Desa Jahiang',
      password_hash: passwordHash,
      role: 'super_admin',
      is_active: true,
    }),
  });
}

function rowToAdminUserRecord(row: DbAdminUserRow): AdminUserRecord {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    passwordHash: row.password_hash,
    role: row.role,
    isActive: row.is_active,
    contactEnc: row.contact_enc,
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at,
  };
}

export async function findAdminByUsername(
  env: ServerEnv,
  username: string
): Promise<AdminUserRecord | null> {
  await ensureBootstrapSuperAdmin(env);
  const normalized = username.trim().toLowerCase();
  const mode = resolveStorageMode(env);

  if (mode === 'local-dev') {
    for (const u of localDb.users.values()) {
      if (u.username === normalized) return rowToAdminUserRecord(u);
    }
    return null;
  }

  const rows = await supabaseFetch<DbAdminUserRow[]>(
    env,
    `/rest/v1/admin_users?username=eq.${encodeURIComponent(normalized)}&limit=1`
  );
  return rows[0] ? rowToAdminUserRecord(rows[0]) : null;
}

export async function findAdminById(
  env: ServerEnv,
  id: string
): Promise<AdminUserRecord | null> {
  const mode = resolveStorageMode(env);
  if (mode === 'local-dev') {
    await ensureLocalDevInitialized(env);
    const u = localDb.users.get(id);
    return u ? rowToAdminUserRecord(u) : null;
  }

  const rows = await supabaseFetch<DbAdminUserRow[]>(
    env,
    `/rest/v1/admin_users?id=eq.${encodeURIComponent(id)}&limit=1`
  );
  return rows[0] ? rowToAdminUserRecord(rows[0]) : null;
}

export async function touchAdminLastLogin(
  env: ServerEnv,
  id: string
): Promise<void> {
  const nowIso = new Date().toISOString();
  const mode = resolveStorageMode(env);
  if (mode === 'local-dev') {
    const u = localDb.users.get(id);
    if (u) u.last_login_at = nowIso;
    return;
  }

  await supabaseFetch(
    env,
    `/rest/v1/admin_users?id=eq.${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ last_login_at: nowIso }),
    }
  );
}

export async function updateAdminPasswordHash(
  env: ServerEnv,
  id: string,
  newPasswordHash: string
): Promise<void> {
  const mode = resolveStorageMode(env);
  if (mode === 'local-dev') {
    const u = localDb.users.get(id);
    if (u) u.password_hash = newPasswordHash;
    return;
  }

  await supabaseFetch(
    env,
    `/rest/v1/admin_users?id=eq.${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ password_hash: newPasswordHash }),
    }
  );
}

export async function listAdminUsers(
  env: ServerEnv
): Promise<AdminUserPublic[]> {
  await ensureBootstrapSuperAdmin(env);
  const mode = resolveStorageMode(env);
  const encSecret = resolveEncryptionSecret(env);

  const rows: DbAdminUserRow[] =
    mode === 'local-dev'
      ? Array.from(localDb.users.values()).sort((a, b) =>
          a.created_at.localeCompare(b.created_at)
        )
      : await supabaseFetch<DbAdminUserRow[]>(
          env,
          '/rest/v1/admin_users?order=created_at.asc'
        );

  return Promise.all(
    rows.map(async (r) => {
      let contactNote: string | undefined;
      if (r.contact_enc) {
        try {
          contactNote = await decryptAesGcm(
            r.contact_enc,
            encSecret,
            `user-contact:${r.username}`
          );
        } catch {
          contactNote = '[Terenkripsi]';
        }
      }
      return {
        id: r.id,
        username: r.username,
        displayName: r.display_name,
        role: r.role,
        isActive: r.is_active,
        contactNote,
        createdAt: r.created_at,
        lastLoginAt: r.last_login_at,
      };
    })
  );
}

export async function createAdminUser(
  env: ServerEnv,
  input: {
    username: string;
    displayName: string;
    passwordHash: string;
    role: AdminRole;
    contactNote?: string;
  }
): Promise<AdminUserPublic> {
  const mode = resolveStorageMode(env);
  const encSecret = resolveEncryptionSecret(env);
  const normalizedUsername = input.username.trim().toLowerCase();
  const contactEnc =
    input.contactNote && input.contactNote.trim().length > 0
      ? await encryptAesGcm(
          input.contactNote.trim(),
          encSecret,
          `user-contact:${normalizedUsername}`
        )
      : null;

  if (mode === 'local-dev') {
    await ensureLocalDevInitialized(env);
    for (const u of localDb.users.values()) {
      if (u.username === normalizedUsername) {
        throw new Error('Username tersebut sudah terdaftar.');
      }
    }
    const id = crypto.randomUUID();
    const nowIso = new Date().toISOString();
    const row: DbAdminUserRow = {
      id,
      username: normalizedUsername,
      display_name: input.displayName.trim(),
      password_hash: input.passwordHash,
      role: input.role,
      is_active: true,
      contact_enc: contactEnc,
      created_at: nowIso,
      last_login_at: null,
    };
    localDb.users.set(id, row);
    return {
      id,
      username: row.username,
      displayName: row.display_name,
      role: row.role,
      isActive: true,
      contactNote: input.contactNote?.trim() || undefined,
      createdAt: nowIso,
      lastLoginAt: null,
    };
  }

  const created = await supabaseFetch<DbAdminUserRow[]>(
    env,
    '/rest/v1/admin_users',
    {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        username: normalizedUsername,
        display_name: input.displayName.trim(),
        password_hash: input.passwordHash,
        role: input.role,
        is_active: true,
        contact_enc: contactEnc,
      }),
    }
  );
  const row = created[0];
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    role: row.role,
    isActive: row.is_active,
    contactNote: input.contactNote?.trim() || undefined,
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at,
  };
}

export async function setAdminUserActive(
  env: ServerEnv,
  id: string,
  isActive: boolean
): Promise<void> {
  const mode = resolveStorageMode(env);
  if (mode === 'local-dev') {
    const u = localDb.users.get(id);
    if (u) u.is_active = isActive;
    return;
  }

  await supabaseFetch(
    env,
    `/rest/v1/admin_users?id=eq.${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ is_active: isActive }),
    }
  );
}

// ============================================================================
// Rate Limiting Login (Maks. 5 Gagal dalam 15 Menit)
// ============================================================================

const MAX_LOGIN_FAILS = 5;
const LOCK_WINDOW_MS = 15 * 60 * 1000;

export async function checkLoginRateLimit(
  env: ServerEnv,
  attemptKey: string
): Promise<{ blocked: boolean; retryAfterSeconds: number }> {
  const mode = resolveStorageMode(env);
  const now = Date.now();

  let row: DbLoginAttemptRow | undefined;
  if (mode === 'local-dev') {
    row = localDb.loginAttempts.get(attemptKey);
  } else if (mode === 'supabase') {
    const rows = await supabaseFetch<DbLoginAttemptRow[]>(
      env,
      `/rest/v1/login_attempts?attempt_key=eq.${encodeURIComponent(attemptKey)}&limit=1`
    );
    row = rows[0];
  }

  if (!row?.locked_until) {
    return { blocked: false, retryAfterSeconds: 0 };
  }

  const lockedUntilMs = new Date(row.locked_until).getTime();
  if (lockedUntilMs > now) {
    return {
      blocked: true,
      retryAfterSeconds: Math.ceil((lockedUntilMs - now) / 1000),
    };
  }
  return { blocked: false, retryAfterSeconds: 0 };
}

export async function recordLoginFailure(
  env: ServerEnv,
  attemptKey: string
): Promise<void> {
  const mode = resolveStorageMode(env);
  const now = Date.now();
  const nowIso = new Date(now).toISOString();

  let prev: DbLoginAttemptRow | undefined;
  if (mode === 'local-dev') {
    prev = localDb.loginAttempts.get(attemptKey);
  } else if (mode === 'supabase') {
    const rows = await supabaseFetch<DbLoginAttemptRow[]>(
      env,
      `/rest/v1/login_attempts?attempt_key=eq.${encodeURIComponent(attemptKey)}&limit=1`
    );
    prev = rows[0];
  }

  const isExpiredOrMissing =
    !prev || now - new Date(prev.first_failed_at).getTime() > LOCK_WINDOW_MS;
  const failCount = isExpiredOrMissing || !prev ? 1 : prev.fail_count + 1;
  const firstFailedAt =
    isExpiredOrMissing || !prev ? nowIso : prev.first_failed_at;
  const lockedUntil =
    failCount >= MAX_LOGIN_FAILS
      ? new Date(now + LOCK_WINDOW_MS).toISOString()
      : null;

  const updated: DbLoginAttemptRow = {
    attempt_key: attemptKey,
    fail_count: failCount,
    first_failed_at: firstFailedAt,
    locked_until: lockedUntil,
  };

  if (mode === 'local-dev') {
    localDb.loginAttempts.set(attemptKey, updated);
    return;
  }
  if (mode === 'supabase') {
    await supabaseFetch(
      env,
      '/rest/v1/login_attempts?on_conflict=attempt_key',
      {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify(updated),
      }
    );
  }
}

export async function clearLoginFailures(
  env: ServerEnv,
  attemptKey: string
): Promise<void> {
  const mode = resolveStorageMode(env);
  if (mode === 'local-dev') {
    localDb.loginAttempts.delete(attemptKey);
    return;
  }
  if (mode === 'supabase') {
    await supabaseFetch(
      env,
      `/rest/v1/login_attempts?attempt_key=eq.${encodeURIComponent(attemptKey)}`,
      { method: 'DELETE' }
    );
  }
}

// ============================================================================
// Audit Logs (Jejak Integritas SHA-256)
// ============================================================================

export async function appendAuditLog(
  env: ServerEnv,
  entry: {
    actorUsername: string;
    action: string;
    targetId?: string | null;
    summary: string;
    payloadSha256: string;
  }
): Promise<void> {
  const mode = resolveStorageMode(env);
  if (mode === 'local-dev') {
    localDb.auditLogs.unshift({
      id: localDb.nextAuditId++,
      created_at: new Date().toISOString(),
      actor_username: entry.actorUsername,
      action: entry.action,
      target_id: entry.targetId ?? null,
      summary: entry.summary,
      payload_sha256: entry.payloadSha256,
    });
    if (localDb.auditLogs.length > 100) {
      localDb.auditLogs.length = 100;
    }
    return;
  }

  if (mode === 'supabase') {
    await supabaseFetch(env, '/rest/v1/audit_logs', {
      method: 'POST',
      body: JSON.stringify({
        actor_username: entry.actorUsername,
        action: entry.action,
        target_id: entry.targetId ?? null,
        summary: entry.summary,
        payload_sha256: entry.payloadSha256,
      }),
    });
  }
}

export async function listAuditLogs(
  env: ServerEnv,
  limit: number = 40
): Promise<AuditLogEntry[]> {
  const mode = resolveStorageMode(env);
  const rows: DbAuditLogRow[] =
    mode === 'local-dev'
      ? localDb.auditLogs.slice(0, limit)
      : await supabaseFetch<DbAuditLogRow[]>(
          env,
          `/rest/v1/audit_logs?order=created_at.desc&limit=${limit}`
        );

  return rows.map((r) => ({
    id: r.id,
    createdAt: r.created_at,
    actorUsername: r.actor_username,
    action: r.action,
    targetId: r.target_id,
    summary: r.summary,
    payloadSha256: r.payload_sha256,
  }));
}

// ============================================================================
// Upload Foto ke Supabase Storage (Fallback Data URL pada Local Dev)
// ============================================================================

export async function uploadUmkmImage(
  env: ServerEnv,
  bytes: Uint8Array,
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp',
  ext: 'jpg' | 'png' | 'webp',
  sha256: string
): Promise<string> {
  const mode = resolveStorageMode(env);
  if (mode === 'local-dev') {
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return `data:${mimeType};base64,${btoa(binary)}`;
  }

  const baseUrl = env.SUPABASE_URL!.trim().replace(/\/+$/, '');
  const key = env.SUPABASE_SERVICE_ROLE_KEY!.trim();
  const bucket = env.SUPABASE_STORAGE_BUCKET?.trim() || 'umkm-images';
  const fileName = `${Date.now()}-${sha256.slice(0, 12)}.${ext}`;
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);

  const res = await fetch(
    `${baseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${fileName}`,
    {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': mimeType,
        'Cache-Control': '31536000',
        'x-upsert': 'true',
      },
      body: copy.buffer,
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`Gagal mengunggah foto ke Supabase Storage: ${errText}`);
  }

  return `${baseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${fileName}`;
}
