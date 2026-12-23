import type { UmkmItem } from '../data/umkmShared';
import type {
  AdminRole,
  AdminUmkmRecord,
  AdminUserPublic,
  AuditLogEntry,
  EncryptedBackupEnvelope,
  UmkmInputPayload,
} from '../../server/types';

export type StorageModeClient = 'supabase' | 'local-dev' | 'unconfigured-prod';

export interface AuthSessionUser {
  id: string;
  username: string;
  displayName: string;
  role: AdminRole;
  exp?: number;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers);

  if (method !== 'GET' && method !== 'HEAD') {
    headers.set('X-Requested-With', 'umkm-admin');
    if (options.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
  }

  const res = await fetch(path, {
    ...options,
    method,
    headers,
    credentials: 'same-origin',
  });

  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(
      data.error || `Permintaan gagal dengan kode status ${res.status}.`
    );
  }
  return data;
}

export const apiClient = {
  getPublicUmkm: () =>
    apiRequest<{
      items: UmkmItem[];
      storageMode: StorageModeClient;
      isSampleFallback: boolean;
    }>('/api/umkm'),

  getSession: () =>
    apiRequest<{
      authenticated: boolean;
      storageMode: StorageModeClient;
      user?: AuthSessionUser;
    }>('/api/auth/me'),

  login: (username: string, password: string) =>
    apiRequest<{
      user: AuthSessionUser;
      storageMode: StorageModeClient;
    }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  logout: () =>
    apiRequest<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
    }),

  changePassword: (currentPassword: string, newPassword: string) =>
    apiRequest<{ ok: boolean }>('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  listAdminUmkm: () =>
    apiRequest<{
      items: AdminUmkmRecord[];
      storageMode: StorageModeClient;
    }>('/api/admin/umkm'),

  createUmkm: (payload: UmkmInputPayload) =>
    apiRequest<{ item: AdminUmkmRecord }>('/api/admin/umkm', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateUmkm: (id: string, payload: UmkmInputPayload) =>
    apiRequest<{ item: AdminUmkmRecord }>(
      `/api/admin/umkm/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    ),

  deleteUmkm: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/admin/umkm/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  seedInitialUmkm: () =>
    apiRequest<{ items: AdminUmkmRecord[]; count: number }>(
      '/api/admin/umkm/seed',
      { method: 'POST' }
    ),

  uploadPhoto: (dataUrl: string) =>
    apiRequest<{ url: string; sha256: string }>('/api/admin/upload', {
      method: 'POST',
      body: JSON.stringify({ dataUrl }),
    }),

  listAuditLogs: () =>
    apiRequest<{ logs: AuditLogEntry[] }>('/api/admin/audit-logs'),

  exportEncryptedBackup: (passphrase: string) =>
    apiRequest<{ backup: EncryptedBackupEnvelope }>(
      '/api/admin/backup/export',
      {
        method: 'POST',
        body: JSON.stringify({ passphrase }),
      }
    ),

  importEncryptedBackup: (
    passphrase: string,
    backup: EncryptedBackupEnvelope
  ) =>
    apiRequest<{
      ok: boolean;
      importedCount: number;
      items: AdminUmkmRecord[];
    }>('/api/admin/backup/import', {
      method: 'POST',
      body: JSON.stringify({ passphrase, backup }),
    }),

  listAdminUsers: () =>
    apiRequest<{ users: AdminUserPublic[] }>('/api/admin/users'),

  createAdminUser: (input: {
    username: string;
    displayName: string;
    password: string;
    role: AdminRole;
    contactNote?: string;
  }) =>
    apiRequest<{ user: AdminUserPublic }>('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  updateAdminUser: (
    id: string,
    patch: { isActive?: boolean; newPassword?: string }
  ) =>
    apiRequest<{ users: AdminUserPublic[] }>(
      `/api/admin/users/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(patch),
      }
    ),
};
