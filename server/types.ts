import type {
  FallbackTema,
  KategoriId,
  NamaDusun,
  ProdukItem,
  UmkmItem,
} from '../src/data/umkmShared.ts';

export type AdminRole = 'super_admin' | 'operator';

export interface ServerEnv {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  SUPABASE_STORAGE_BUCKET?: string;
  AUTH_SECRET?: string;
  DATA_ENCRYPTION_KEY?: string;
  ADMIN_INITIAL_USERNAME?: string;
  ADMIN_INITIAL_PASSWORD?: string;
  NODE_ENV?: string;
  VERCEL?: string;
  CF_PAGES?: string;
  [key: string]: string | undefined;
}

export interface SessionClaims {
  /** User ID */
  sub: string;
  /** Username */
  usr: string;
  /** Display name */
  name: string;
  /** Role */
  role: AdminRole;
  /** Issued at (unix seconds) */
  iat: number;
  /** Expiration (unix seconds) */
  exp: number;
  /** Unique token ID */
  jti: string;
}

export interface AdminUserRecord {
  id: string;
  username: string;
  displayName: string;
  passwordHash: string;
  role: AdminRole;
  isActive: boolean;
  /** Dienkripsi dengan AES-256-GCM saat disimpan */
  contactEnc?: string | null;
  createdAt: string;
  lastLoginAt?: string | null;
}

export interface AdminUserPublic {
  id: string;
  username: string;
  displayName: string;
  role: AdminRole;
  isActive: boolean;
  /** Kontak pribadi hasil dekripsi AES-256-GCM (hanya untuk super_admin) */
  contactNote?: string;
  createdAt: string;
  lastLoginAt?: string | null;
}

export interface AdminUmkmRecord extends UmkmItem {
  isPublished: boolean;
  urutan: number;
  /** Catatan internal perangkat desa (dienkripsi AES-256-GCM di database, tidak dikirim ke publik) */
  catatanInternal?: string;
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface UmkmInputPayload {
  id?: string;
  namaUsaha: string;
  kategori: KategoriId;
  dusun: NamaDusun;
  unggulan?: boolean;
  foto?: string;
  fallbackTema?: FallbackTema;
  deskripsiSingkat: string;
  ceritaUsaha: string;
  namaPemilik: string;
  alamatLengkap: string;
  jamOperasional: string;
  kisaranHarga: string;
  produkUnggulan: ProdukItem[];
  whatsapp: string;
  shopeeUrl?: string;
  tiktokShopUrl?: string;
  googleMapsUrl: string;
  tahunBerdiri?: string;
  isPublished?: boolean;
  urutan?: number;
  catatanInternal?: string;
}

export interface AuditLogEntry {
  id: number;
  createdAt: string;
  actorUsername: string;
  action: string;
  targetId?: string | null;
  summary: string;
  payloadSha256: string;
}

export interface EncryptedBackupEnvelope {
  format: 'umkm-jahiang-encrypted-backup-v1';
  algorithm: 'AES-256-GCM + PBKDF2-HMAC-SHA512';
  exportedAt: string;
  exportedBy: string;
  totalItems: number;
  plaintextSha256: string;
  salt: string;
  ciphertext: string;
}
