/**
 * ============================================================================
 * PORTABLE API ROUTER (W3C Web Standard Request / Response)
 * ============================================================================
 * Satu sumber logika backend untuk:
 * - Vercel Functions (`api/[...route].ts`)
 * - Cloudflare Pages Functions (`functions/api/[[route]].ts`)
 * - Vite Local Dev Middleware (`vite.config.ts`)
 */

import {
  BASE_UMKM_SEED,
  DEFAULT_FALLBACK_BY_KATEGORI,
  FALLBACK_TEMA_LIST,
  KATEGORI_IDS,
  NAMA_DUSUN_LIST,
  normalizeWhatsAppNumber,
  slugifyUmkmId,
  type FallbackTema,
  type KategoriId,
  type NamaDusun,
  type ProdukItem,
} from '../src/data/umkmShared.ts';
import {
  decryptWithPassphrase,
  encryptWithPassphrase,
  hashPassword,
  sha256Hex,
  signSessionJwt,
  verifyPassword,
  verifySessionJwt,
} from './crypto.ts';
import {
  appendAuditLog,
  checkLoginRateLimit,
  clearLoginFailures,
  createAdminUser,
  deleteUmkmRecord,
  findAdminById,
  findAdminByUsername,
  listAdminUmkm,
  listAdminUsers,
  listAuditLogs,
  listPublicUmkm,
  recordLoginFailure,
  resolveAuthSecret,
  resolveStorageMode,
  setAdminUserActive,
  touchAdminLastLogin,
  updateAdminPasswordHash,
  uploadUmkmImage,
  upsertUmkmRecord,
} from './store.ts';
import type {
  AdminRole,
  AdminUmkmRecord,
  EncryptedBackupEnvelope,
  ServerEnv,
  SessionClaims,
  UmkmInputPayload,
} from './types.ts';

const SESSION_COOKIE_NAME = 'umkm_jahiang_session';
const SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 jam
const MAX_UPLOAD_BYTES = 1_600_000; // ~1.6 MB

function jsonResponse(
  data: unknown,
  status: number = 200,
  extraHeaders?: Record<string, string>
): Response {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  return new Response(JSON.stringify(data), { status, headers });
}

function parseCookies(cookieHeader: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

function buildSessionCookie(
  token: string,
  isHttps: boolean,
  maxAgeSeconds: number
): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isHttps) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

function getClientIp(request: Request): string {
  const cfIp = request.headers.get('cf-connecting-ip');
  if (cfIp) return cfIp.trim();
  const xff = request.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return 'local';
}

function verifyCsrfProtection(request: Request): string | null {
  const method = request.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return null;
  }

  // Wajib header custom dari fetch client (tidak bisa dikirim oleh form lintas-domain)
  const requestedWith = request.headers.get('x-requested-with');
  if (requestedWith !== 'umkm-admin') {
    return 'Permintaan ditolak: header keamanan CSRF tidak valid.';
  }

  const origin = request.headers.get('origin');
  if (origin) {
    const reqOrigin = new URL(request.url).origin;
    if (origin !== reqOrigin) {
      return 'Permintaan ditolak: Origin lintas domain tidak diizinkan.';
    }
  }
  return null;
}

async function authenticateAdmin(
  request: Request,
  env: ServerEnv
): Promise<{ claims: SessionClaims } | { error: Response }> {
  if (resolveStorageMode(env) === 'unconfigured-prod') {
    return {
      error: jsonResponse(
        {
          error:
            'Database produksi belum dikonfigurasi. Isi SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, dan AUTH_SECRET pada Environment Variables.',
        },
        503
      ),
    };
  }

  const cookies = parseCookies(request.headers.get('cookie'));
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) {
    return {
      error: jsonResponse({ error: 'Sesi login tidak ditemukan.' }, 401),
    };
  }

  const secret = resolveAuthSecret(env);
  const claims = await verifySessionJwt(token, secret);
  if (!claims) {
    return {
      error: jsonResponse(
        { error: 'Sesi tidak valid atau sudah kedaluwarsa. Silakan login kembali.' },
        401
      ),
    };
  }

  // Pastikan akun masih aktif di database (mencegah token lama tetap dipakai saat akun dinonaktifkan)
  const dbUser = await findAdminById(env, claims.sub);
  if (!dbUser || !dbUser.isActive) {
    return {
      error: jsonResponse(
        { error: 'Akun ini sudah tidak aktif. Hubungi Super Admin desa.' },
        403
      ),
    };
  }

  return {
    claims: {
      ...claims,
      role: dbUser.role,
      name: dbUser.displayName,
    },
  };
}

// ============================================================================
// Validasi & Sanitasi Input UMKM
// ============================================================================

function sanitizeOptionalUrl(raw?: string): string | undefined {
  if (!raw || !raw.trim()) return undefined;
  const trimmed = raw.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error('URL harus diawali https:// atau http://');
    }
    return parsed.toString();
  } catch {
    throw new Error(`Format tautan tidak valid: "${trimmed}"`);
  }
}

function validateAndNormalizeUmkmInput(
  body: UmkmInputPayload,
  existingId?: string
): Omit<AdminUmkmRecord, 'createdAt' | 'updatedAt'> {
  const namaUsaha = (body.namaUsaha ?? '').trim();
  if (namaUsaha.length < 3 || namaUsaha.length > 120) {
    throw new Error('Nama usaha wajib diisi (3 - 120 karakter).');
  }

  const kategori = body.kategori;
  if (!KATEGORI_IDS.includes(kategori)) {
    throw new Error('Kategori usaha tidak valid.');
  }

  const dusun = body.dusun;
  if (!NAMA_DUSUN_LIST.includes(dusun)) {
    throw new Error('Nama dusun tidak valid.');
  }

  const deskripsiSingkat = (body.deskripsiSingkat ?? '').trim();
  if (deskripsiSingkat.length < 10 || deskripsiSingkat.length > 180) {
    throw new Error('Deskripsi singkat wajib diisi (10 - 180 karakter).');
  }

  const ceritaUsaha = (body.ceritaUsaha ?? '').trim() || deskripsiSingkat;
  const namaPemilik = (body.namaPemilik ?? '').trim();
  if (namaPemilik.length < 2) {
    throw new Error('Nama pemilik usaha wajib diisi.');
  }

  const alamatLengkap =
    (body.alamatLengkap ?? '').trim() ||
    `${dusun}, Desa Jahiang, Kec. Salawu, Tasikmalaya`;
  const jamOperasional =
    (body.jamOperasional ?? '').trim() || 'Setiap hari, 08.00 - 17.00 WIB';
  const kisaranHarga = (body.kisaranHarga ?? '').trim();
  if (!kisaranHarga) {
    throw new Error('Kisaran harga wajib diisi (misal: Rp 15.000 - Rp 45.000).');
  }

  const whatsapp = normalizeWhatsAppNumber(body.whatsapp ?? '');
  if (!/^62\d{8,14}$/.test(whatsapp)) {
    throw new Error(
      'Nomor WhatsApp tidak valid. Contoh yang benar: 081234567890 atau 6281234567890.'
    );
  }

  const produkRaw = Array.isArray(body.produkUnggulan) ? body.produkUnggulan : [];
  const produkUnggulan: ProdukItem[] = produkRaw
    .map((p) => ({
      nama: String(p?.nama ?? '').trim(),
      harga: String(p?.harga ?? '').trim(),
      satuan: String(p?.satuan ?? '').trim() || undefined,
    }))
    .filter((p) => p.nama.length > 0 && p.harga.length > 0);

  if (produkUnggulan.length === 0) {
    throw new Error('Minimal masukkan 1 produk/layanan beserta harganya.');
  }

  const googleMapsUrl =
    sanitizeOptionalUrl(body.googleMapsUrl) ||
    'https://www.google.com/maps/search/?api=1&query=Desa+Jahiang+Salawu+Tasikmalaya';
  const shopeeUrl = sanitizeOptionalUrl(body.shopeeUrl);
  const tiktokShopUrl = sanitizeOptionalUrl(body.tiktokShopUrl);

  const fotoRaw = (body.foto ?? '').trim();
  if (
    fotoRaw &&
    !fotoRaw.startsWith('https://') &&
    !fotoRaw.startsWith('http://') &&
    !fotoRaw.startsWith('/') &&
    !fotoRaw.startsWith('data:image/')
  ) {
    throw new Error('Format foto produk tidak diizinkan.');
  }

  const fallbackTema: FallbackTema =
    body.fallbackTema && FALLBACK_TEMA_LIST.includes(body.fallbackTema)
      ? body.fallbackTema
      : DEFAULT_FALLBACK_BY_KATEGORI[kategori];

  const id = existingId || slugifyUmkmId(body.id?.trim() || namaUsaha);
  const tahunBerdiri = body.tahunBerdiri?.trim()
    ? body.tahunBerdiri.trim().slice(0, 10)
    : undefined;

  return {
    id,
    namaUsaha,
    kategori: kategori as KategoriId,
    dusun: dusun as NamaDusun,
    unggulan: Boolean(body.unggulan),
    foto: fotoRaw,
    fallbackTema,
    deskripsiSingkat,
    ceritaUsaha,
    namaPemilik,
    alamatLengkap,
    jamOperasional,
    kisaranHarga,
    produkUnggulan,
    whatsapp,
    shopeeUrl,
    tiktokShopUrl,
    googleMapsUrl,
    tahunBerdiri,
    isPublished: body.isPublished !== false,
    urutan: Number.isFinite(Number(body.urutan)) ? Number(body.urutan) : 100,
    catatanInternal: body.catatanInternal?.trim() || undefined,
  };
}

/** Validasi magic bytes gambar asli (JPEG, PNG, WebP) untuk mencegah spoofing MIME */
function detectImageMagic(bytes: Uint8Array): {
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  ext: 'jpg' | 'png' | 'webp';
} | null {
  if (
    bytes.length > 4 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return { mimeType: 'image/jpeg', ext: 'jpg' };
  }
  if (
    bytes.length > 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return { mimeType: 'image/png', ext: 'png' };
  }
  if (
    bytes.length > 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mimeType: 'image/webp', ext: 'webp' };
  }
  return null;
}

// ============================================================================
// Handler Utama API
// ============================================================================

export async function handleApiRequest(
  request: Request,
  env: ServerEnv = {}
): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();
  const isHttps = url.protocol === 'https:';

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  const csrfError = verifyCsrfProtection(request);
  if (csrfError) {
    return jsonResponse({ error: csrfError }, 403);
  }

  try {
    // 1. Health & Mode Info
    if (path === '/api/health' && method === 'GET') {
      return jsonResponse({
        ok: true,
        storageMode: resolveStorageMode(env),
        crypto: {
          passwordHash: 'PBKDF2-HMAC-SHA512 (100k iterasi + 16B salt)',
          sessionToken: 'JWT HMAC-SHA256 (HttpOnly SameSite=Strict Cookie)',
          dataAtRest: 'AES-256-GCM (12B IV + 128b Auth Tag)',
          auditIntegrity: 'SHA-256',
        },
      });
    }

    // 2. Public UMKM List
    if (path === '/api/umkm' && method === 'GET') {
      const { items, isSampleFallback } = await listPublicUmkm(env);
      return jsonResponse(
        {
          items,
          storageMode: resolveStorageMode(env),
          isSampleFallback,
        },
        200,
        {
          'Cache-Control': 'public, max-age=15, stale-while-revalidate=60',
        }
      );
    }

    // 3. Auth: Login
    if (path === '/api/auth/login' && method === 'POST') {
      if (resolveStorageMode(env) === 'unconfigured-prod') {
        return jsonResponse(
          {
            error:
              'Database Supabase belum dikonfigurasi di server. Atur SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, AUTH_SECRET, ADMIN_INITIAL_USERNAME, dan ADMIN_INITIAL_PASSWORD.',
          },
          503
        );
      }

      const body = (await request.json()) as {
        username?: string;
        password?: string;
      };
      const username = (body.username ?? '').trim().toLowerCase();
      const password = body.password ?? '';

      if (!username || !password) {
        return jsonResponse(
          { error: 'Username dan password wajib diisi.' },
          400
        );
      }

      const ip = getClientIp(request);
      const attemptKey = await sha256Hex(`login:${ip}:${username}`);
      const rateLimit = await checkLoginRateLimit(env, attemptKey);
      if (rateLimit.blocked) {
        const minutes = Math.ceil(rateLimit.retryAfterSeconds / 60);
        return jsonResponse(
          {
            error: `Terlalu banyak percobaan login gagal. Coba lagi dalam ${minutes} menit.`,
          },
          429
        );
      }

      const user = await findAdminByUsername(env, username);
      // Jalankan verifikasi hash dummy bila user tidak ditemukan agar waktu respons tetap seragam
      const dummyHash =
        '$pbkdf2-sha512$i=100000$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
      const passwordValid = await verifyPassword(
        password,
        user ? user.passwordHash : dummyHash
      );

      if (!user || !passwordValid || !user.isActive) {
        await recordLoginFailure(env, attemptKey);
        await appendAuditLog(env, {
          actorUsername: username,
          action: 'LOGIN_FAILED',
          summary: `Percobaan login gagal dari IP ${ip}`,
          payloadSha256: attemptKey,
        });
        return jsonResponse(
          { error: 'Username atau password tidak sesuai.' },
          401
        );
      }

      await clearLoginFailures(env, attemptKey);
      await touchAdminLastLogin(env, user.id);

      const secret = resolveAuthSecret(env);
      const token = await signSessionJwt(
        {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          role: user.role,
        },
        secret,
        SESSION_TTL_SECONDS
      );

      await appendAuditLog(env, {
        actorUsername: user.username,
        action: 'LOGIN_SUCCESS',
        summary: `${user.displayName} berhasil masuk ke dashboard`,
        payloadSha256: await sha256Hex(`${user.id}:${Date.now()}`),
      });

      return jsonResponse(
        {
          user: {
            id: user.id,
            username: user.username,
            displayName: user.displayName,
            role: user.role,
          },
          storageMode: resolveStorageMode(env),
        },
        200,
        {
          'Set-Cookie': buildSessionCookie(token, isHttps, SESSION_TTL_SECONDS),
        }
      );
    }

    // 4. Auth: Logout
    if (path === '/api/auth/logout' && method === 'POST') {
      return jsonResponse(
        { ok: true },
        200,
        {
          'Set-Cookie': buildSessionCookie('', isHttps, 0),
        }
      );
    }

    // 5. Auth: Check Active Session
    if (path === '/api/auth/me' && method === 'GET') {
      const storageMode = resolveStorageMode(env);
      if (storageMode === 'unconfigured-prod') {
        return jsonResponse({ authenticated: false, storageMode }, 200);
      }

      const auth = await authenticateAdmin(request, env);
      if ('error' in auth) {
        return jsonResponse({ authenticated: false, storageMode }, 200);
      }

      return jsonResponse({
        authenticated: true,
        storageMode,
        user: {
          id: auth.claims.sub,
          username: auth.claims.usr,
          displayName: auth.claims.name,
          role: auth.claims.role,
          exp: auth.claims.exp,
        },
      });
    }

    // ========================================================================
    // Semua endpoint di bawah ini wajib melewati autentikasi JWT Admin
    // ========================================================================
    const auth = await authenticateAdmin(request, env);
    if ('error' in auth) {
      return auth.error;
    }
    const { claims } = auth;

    // 6. Auth: Ganti Password Mandiri
    if (path === '/api/auth/change-password' && method === 'POST') {
      const body = (await request.json()) as {
        currentPassword?: string;
        newPassword?: string;
      };
      if (!body.currentPassword || !body.newPassword) {
        return jsonResponse(
          { error: 'Password lama dan password baru wajib diisi.' },
          400
        );
      }
      if (body.newPassword.length < 8) {
        return jsonResponse(
          { error: 'Password baru minimal harus 8 karakter.' },
          400
        );
      }

      const dbUser = await findAdminById(env, claims.sub);
      if (!dbUser) {
        return jsonResponse({ error: 'Akun tidak ditemukan.' }, 404);
      }

      const ok = await verifyPassword(body.currentPassword, dbUser.passwordHash);
      if (!ok) {
        return jsonResponse({ error: 'Password saat ini tidak sesuai.' }, 401);
      }

      const newHash = await hashPassword(body.newPassword);
      await updateAdminPasswordHash(env, dbUser.id, newHash);
      await appendAuditLog(env, {
        actorUsername: claims.usr,
        action: 'CHANGE_PASSWORD',
        targetId: dbUser.username,
        summary: 'Memperbarui password akun sendiri (PBKDF2-HMAC-SHA512)',
        payloadSha256: await sha256Hex(newHash),
      });

      return jsonResponse({ ok: true });
    }

    // 7. Admin UMKM: List & Create
    if (path === '/api/admin/umkm' && method === 'GET') {
      const items = await listAdminUmkm(env);
      return jsonResponse({ items, storageMode: resolveStorageMode(env) });
    }

    if (path === '/api/admin/umkm' && method === 'POST') {
      const body = (await request.json()) as UmkmInputPayload;
      const existingList = await listAdminUmkm(env);
      let normalized = validateAndNormalizeUmkmInput(body);

      // Pastikan slug unik jika membuat baru
      if (existingList.some((x) => x.id === normalized.id)) {
        normalized = {
          ...normalized,
          id: `${normalized.id}-${Date.now().toString(36).slice(-4)}`,
        };
      }

      const saved = await upsertUmkmRecord(env, normalized, claims.usr);
      const hash = await sha256Hex(JSON.stringify(saved));
      await appendAuditLog(env, {
        actorUsername: claims.usr,
        action: 'CREATE_UMKM',
        targetId: saved.id,
        summary: `Menambahkan UMKM "${saved.namaUsaha}" (${saved.dusun})`,
        payloadSha256: hash,
      });

      return jsonResponse({ item: saved }, 201);
    }

    // 8. Admin UMKM: Seed 9 Data Contoh Awal
    if (path === '/api/admin/umkm/seed' && method === 'POST') {
      let count = 0;
      for (let i = 0; i < BASE_UMKM_SEED.length; i++) {
        const seed = BASE_UMKM_SEED[i];
        await upsertUmkmRecord(
          env,
          {
            ...seed,
            isPublished: true,
            urutan: (i + 1) * 10,
          },
          claims.usr
        );
        count++;
      }
      await appendAuditLog(env, {
        actorUsername: claims.usr,
        action: 'SEED_UMKM',
        summary: `Memuat ${count} data UMKM contoh awal Desa Jahiang`,
        payloadSha256: await sha256Hex(`seed:${count}:${Date.now()}`),
      });
      const items = await listAdminUmkm(env);
      return jsonResponse({ items, count });
    }

    // 9. Admin UMKM: Update & Delete per ID
    if (path.startsWith('/api/admin/umkm/')) {
      const id = decodeURIComponent(path.slice('/api/admin/umkm/'.length));
      if (!id) {
        return jsonResponse({ error: 'ID UMKM tidak valid.' }, 400);
      }

      if (method === 'PUT') {
        const body = (await request.json()) as UmkmInputPayload;
        const normalized = validateAndNormalizeUmkmInput(body, id);
        const saved = await upsertUmkmRecord(env, normalized, claims.usr);
        const hash = await sha256Hex(JSON.stringify(saved));
        await appendAuditLog(env, {
          actorUsername: claims.usr,
          action: 'UPDATE_UMKM',
          targetId: saved.id,
          summary: `Memperbarui UMKM "${saved.namaUsaha}" (${
            saved.isPublished ? 'Tayang' : 'Draft'
          })`,
          payloadSha256: hash,
        });
        return jsonResponse({ item: saved });
      }

      if (method === 'DELETE') {
        const deleted = await deleteUmkmRecord(env, id);
        if (!deleted) {
          return jsonResponse({ error: 'Data UMKM tidak ditemukan.' }, 404);
        }
        await appendAuditLog(env, {
          actorUsername: claims.usr,
          action: 'DELETE_UMKM',
          targetId: id,
          summary: `Menghapus UMKM dengan ID "${id}"`,
          payloadSha256: await sha256Hex(`delete:${id}:${Date.now()}`),
        });
        return jsonResponse({ ok: true });
      }
    }

    // 10. Upload Foto Produk Tervalidasi (Magic Bytes + SHA-256)
    if (path === '/api/admin/upload' && method === 'POST') {
      const body = (await request.json()) as { dataUrl?: string };
      const dataUrl = body.dataUrl ?? '';
      const match = /^data:image\/[a-zA-Z0-9.+-]+;base64,([A-Za-z0-9+/=]+)$/.exec(
        dataUrl
      );
      if (!match) {
        return jsonResponse(
          { error: 'Data gambar tidak valid. Pilih file foto JPEG, PNG, atau WebP.' },
          400
        );
      }

      const binary = atob(match[1]);
      if (binary.length > MAX_UPLOAD_BYTES) {
        return jsonResponse(
          { error: 'Ukuran foto melebihi batas 1,5 MB. Silakan gunakan foto terkompresi.' },
          413
        );
      }

      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }

      const magic = detectImageMagic(bytes);
      if (!magic) {
        return jsonResponse(
          { error: 'File ditolak: header biner bukan gambar JPEG, PNG, atau WebP asli.' },
          400
        );
      }

      const fileSha256 = await sha256Hex(bytes);
      const publicUrl = await uploadUmkmImage(
        env,
        bytes,
        magic.mimeType,
        magic.ext,
        fileSha256
      );

      await appendAuditLog(env, {
        actorUsername: claims.usr,
        action: 'UPLOAD_IMAGE',
        summary: `Mengunggah foto produk (${Math.round(bytes.length / 1024)} KB)`,
        payloadSha256: fileSha256,
      });

      return jsonResponse({ url: publicUrl, sha256: fileSha256 });
    }

    // 11. Audit Logs
    if (path === '/api/admin/audit-logs' && method === 'GET') {
      const logs = await listAuditLogs(env, 50);
      return jsonResponse({ logs });
    }

    // 12. Backup Terenkripsi AES-256-GCM (Export & Import)
    if (path === '/api/admin/backup/export' && method === 'POST') {
      const body = (await request.json()) as { passphrase?: string };
      const passphrase = body.passphrase ?? '';
      if (passphrase.length < 8) {
        return jsonResponse(
          { error: 'Passphrase enkripsi backup minimal harus 8 karakter.' },
          400
        );
      }

      const items = await listAdminUmkm(env);
      const plaintext = JSON.stringify(items);
      const plaintextSha256 = await sha256Hex(plaintext);
      const { salt, ciphertext } = await encryptWithPassphrase(
        plaintext,
        passphrase,
        'umkm-jahiang-backup-v1'
      );

      const envelope: EncryptedBackupEnvelope = {
        format: 'umkm-jahiang-encrypted-backup-v1',
        algorithm: 'AES-256-GCM + PBKDF2-HMAC-SHA512',
        exportedAt: new Date().toISOString(),
        exportedBy: claims.usr,
        totalItems: items.length,
        plaintextSha256,
        salt,
        ciphertext,
      };

      await appendAuditLog(env, {
        actorUsername: claims.usr,
        action: 'EXPORT_ENCRYPTED_BACKUP',
        summary: `Mengekspor backup terenkripsi AES-256-GCM (${items.length} UMKM)`,
        payloadSha256: plaintextSha256,
      });

      return jsonResponse({ backup: envelope });
    }

    if (path === '/api/admin/backup/import' && method === 'POST') {
      if (claims.role !== 'super_admin') {
        return jsonResponse(
          { error: 'Hanya Super Admin yang dapat memulihkan file backup.' },
          403
        );
      }

      const body = (await request.json()) as {
        passphrase?: string;
        backup?: EncryptedBackupEnvelope;
      };
      const passphrase = body.passphrase ?? '';
      const backup = body.backup;

      if (
        !backup ||
        backup.format !== 'umkm-jahiang-encrypted-backup-v1' ||
        !backup.salt ||
        !backup.ciphertext
      ) {
        return jsonResponse(
          { error: 'Format file backup terenkripsi tidak dikenali.' },
          400
        );
      }

      let decryptedJson: string;
      try {
        decryptedJson = await decryptWithPassphrase(
          backup.ciphertext,
          backup.salt,
          passphrase,
          'umkm-jahiang-backup-v1'
        );
      } catch {
        return jsonResponse(
          {
            error:
              'Gagal mendekripsi backup: passphrase salah atau isi file telah dimodifikasi (auth tag AES-GCM tidak cocok).',
          },
          400
        );
      }

      const verifySha = await sha256Hex(decryptedJson);
      if (verifySha !== backup.plaintextSha256) {
        return jsonResponse(
          { error: 'Checksum SHA-256 data backup tidak cocok.' },
          400
        );
      }

      const parsedItems = JSON.parse(decryptedJson) as UmkmInputPayload[];
      let importedCount = 0;
      for (const rawItem of parsedItems) {
        const clean = validateAndNormalizeUmkmInput(rawItem, rawItem.id);
        await upsertUmkmRecord(env, clean, claims.usr);
        importedCount++;
      }

      await appendAuditLog(env, {
        actorUsername: claims.usr,
        action: 'IMPORT_ENCRYPTED_BACKUP',
        summary: `Memulihkan ${importedCount} UMKM dari backup terenkripsi AES-256-GCM`,
        payloadSha256: verifySha,
      });

      const items = await listAdminUmkm(env);
      return jsonResponse({ ok: true, importedCount, items });
    }

    // 13. Manajemen Akun Operator Desa (Khusus Super Admin)
    if (path === '/api/admin/users' && method === 'GET') {
      if (claims.role !== 'super_admin') {
        return jsonResponse(
          { error: 'Hanya Super Admin yang dapat mengelola akun perangkat desa.' },
          403
        );
      }
      const users = await listAdminUsers(env);
      return jsonResponse({ users });
    }

    if (path === '/api/admin/users' && method === 'POST') {
      if (claims.role !== 'super_admin') {
        return jsonResponse(
          { error: 'Hanya Super Admin yang dapat membuat akun baru.' },
          403
        );
      }

      const body = (await request.json()) as {
        username?: string;
        displayName?: string;
        password?: string;
        role?: AdminRole;
        contactNote?: string;
      };
      const username = (body.username ?? '').trim().toLowerCase();
      if (!/^[a-z0-9_.-]{3,32}$/.test(username)) {
        return jsonResponse(
          {
            error:
              'Username hanya boleh huruf kecil, angka, titik, garis bawah (3 - 32 karakter).',
          },
          400
        );
      }
      const displayName = (body.displayName ?? '').trim();
      if (displayName.length < 2) {
        return jsonResponse({ error: 'Nama tampilan wajib diisi.' }, 400);
      }
      const password = body.password ?? '';
      if (password.length < 8) {
        return jsonResponse(
          { error: 'Password awal minimal harus 8 karakter.' },
          400
        );
      }
      const role: AdminRole =
        body.role === 'super_admin' ? 'super_admin' : 'operator';

      const passwordHash = await hashPassword(password);
      const created = await createAdminUser(env, {
        username,
        displayName,
        passwordHash,
        role,
        contactNote: body.contactNote,
      });

      await appendAuditLog(env, {
        actorUsername: claims.usr,
        action: 'CREATE_ADMIN_USER',
        targetId: created.username,
        summary: `Menambahkan akun ${created.role} "${created.displayName}" (@${created.username})`,
        payloadSha256: await sha256Hex(`${created.id}:${created.username}`),
      });

      return jsonResponse({ user: created }, 201);
    }

    if (path.startsWith('/api/admin/users/') && method === 'PATCH') {
      if (claims.role !== 'super_admin') {
        return jsonResponse(
          { error: 'Hanya Super Admin yang dapat mengubah status akun.' },
          403
        );
      }

      const targetId = decodeURIComponent(path.slice('/api/admin/users/'.length));
      if (targetId === claims.sub) {
        return jsonResponse(
          { error: 'Anda tidak dapat menonaktifkan akun Anda sendiri.' },
          400
        );
      }

      const body = (await request.json()) as {
        isActive?: boolean;
        newPassword?: string;
      };

      if (typeof body.isActive === 'boolean') {
        await setAdminUserActive(env, targetId, body.isActive);
        await appendAuditLog(env, {
          actorUsername: claims.usr,
          action: 'TOGGLE_ADMIN_USER',
          targetId,
          summary: `${body.isActive ? 'Mengaktifkan' : 'Menonaktifkan'} akun perangkat desa`,
          payloadSha256: await sha256Hex(`${targetId}:${body.isActive}`),
        });
      }

      if (body.newPassword) {
        if (body.newPassword.length < 8) {
          return jsonResponse(
            { error: 'Password baru minimal 8 karakter.' },
            400
          );
        }
        const pwHash = await hashPassword(body.newPassword);
        await updateAdminPasswordHash(env, targetId, pwHash);
        await appendAuditLog(env, {
          actorUsername: claims.usr,
          action: 'RESET_OPERATOR_PASSWORD',
          targetId,
          summary: 'Mereset password akun operator desa',
          payloadSha256: await sha256Hex(pwHash),
        });
      }

      const users = await listAdminUsers(env);
      return jsonResponse({ users });
    }

    return jsonResponse({ error: 'Endpoint API tidak ditemukan.' }, 404);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Terjadi kesalahan pada server.';
    console.error(
      JSON.stringify({
        level: 'error',
        path,
        method,
        message,
      })
    );
    const isClientValidation =
      err instanceof Error &&
      !message.startsWith('Supabase API error') &&
      !message.startsWith('Environment variable');
    return jsonResponse(
      { error: message },
      isClientValidation ? 400 : 500
    );
  }
}
