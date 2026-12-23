import assert from 'node:assert/strict';
import test from 'node:test';
import { handleApiRequest } from './app.ts';
import type {
  AdminUmkmRecord,
  AuditLogEntry,
  EncryptedBackupEnvelope,
} from './types.ts';

const ORIGIN = 'http://localhost:3000';

function makeReq(
  path: string,
  init: {
    method?: string;
    body?: unknown;
    cookie?: string;
    withCsrf?: boolean;
  } = {}
): Request {
  const method = init.method ?? 'GET';
  const headers = new Headers();
  if (init.cookie) {
    headers.set('cookie', init.cookie);
  }
  if (method !== 'GET' && init.withCsrf !== false) {
    headers.set('x-requested-with', 'umkm-admin');
    headers.set('origin', ORIGIN);
  }
  if (init.body !== undefined) {
    headers.set('content-type', 'application/json');
  }
  return new Request(`${ORIGIN}${path}`, {
    method,
    headers,
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
}

test('End-to-end API security, CSRF, encrypted notes, backup, and audit logs', async () => {
  // 1. CSRF block when missing custom header
  const csrfBlocked = await handleApiRequest(
    makeReq('/api/auth/login', {
      method: 'POST',
      body: { username: 'admin', password: 'Jahiang130!' },
      withCsrf: false,
    })
  );
  assert.equal(csrfBlocked.status, 403);

  // 2. Unauthorized access to admin endpoint rejected
  const unauthRes = await handleApiRequest(makeReq('/api/admin/umkm'));
  assert.equal(unauthRes.status, 401);

  // 3. Login with valid dev credentials issues HttpOnly SameSite=Strict cookie
  const loginRes = await handleApiRequest(
    makeReq('/api/auth/login', {
      method: 'POST',
      body: { username: 'admin', password: 'Jahiang130!' },
    })
  );
  assert.equal(loginRes.status, 200);
  const setCookie = loginRes.headers.get('set-cookie') ?? '';
  assert.ok(setCookie.includes('HttpOnly'));
  assert.ok(setCookie.includes('SameSite=Strict'));
  const sessionCookie = setCookie.split(';')[0];

  // 4. Create UMKM with AES-256-GCM internal note & 0812 WhatsApp normalization
  const createRes = await handleApiRequest(
    makeReq('/api/admin/umkm', {
      method: 'POST',
      cookie: sessionCookie,
      body: {
        namaUsaha: 'Opak Ketan Bakar Cikareo',
        kategori: 'kuliner',
        dusun: 'Dusun Cikareo',
        deskripsiSingkat: 'Opak ketan bakar arang gurih khas perbukitan Cikareo.',
        ceritaUsaha: 'Dipanggang di atas bara kayu alami.',
        namaPemilik: 'Ibu Kokom',
        kisaranHarga: 'Rp 15.000 - Rp 30.000',
        whatsapp: '0813-2222-3333',
        produkUnggulan: [{ nama: 'Opak Ketan (250g)', harga: 'Rp 15.000' }],
        catatanInternal: 'NIB terverifikasi desa nomor 130/JHG/2026',
        isPublished: true,
      },
    })
  );
  assert.equal(createRes.status, 201);
  const createdJson = (await createRes.json()) as { item: AdminUmkmRecord };
  assert.equal(createdJson.item.whatsapp, '6281322223333');
  assert.equal(
    createdJson.item.catatanInternal,
    'NIB terverifikasi desa nomor 130/JHG/2026'
  );

  // 5. Public /api/umkm exposes the published item WITHOUT internal encrypted note
  const pubRes = await handleApiRequest(makeReq('/api/umkm'));
  assert.equal(pubRes.status, 200);
  const pubJson = (await pubRes.json()) as {
    items: Array<Record<string, unknown>>;
  };
  const pubFound = pubJson.items.find(
    (x) => x.id === createdJson.item.id
  );
  assert.ok(pubFound);
  assert.equal('catatanInternal' in pubFound, false);
  assert.equal('catatan_internal_enc' in pubFound, false);

  // 6. Image upload rejects spoofed non-image binary bytes
  const fakeImgB64 = Buffer.from('<!DOCTYPE html><script>alert(1)</script>').toString(
    'base64'
  );
  const badUpload = await handleApiRequest(
    makeReq('/api/admin/upload', {
      method: 'POST',
      cookie: sessionCookie,
      body: { dataUrl: `data:image/jpeg;base64,${fakeImgB64}` },
    })
  );
  assert.equal(badUpload.status, 400);

  // 7. Encrypted backup export & wrong-passphrase rejection
  const exportRes = await handleApiRequest(
    makeReq('/api/admin/backup/export', {
      method: 'POST',
      cookie: sessionCookie,
      body: { passphrase: 'KunciDesaJahiang2026' },
    })
  );
  assert.equal(exportRes.status, 200);
  const { backup } = (await exportRes.json()) as {
    backup: EncryptedBackupEnvelope;
  };
  assert.ok(backup.ciphertext.startsWith('v1.'));
  assert.equal(
    backup.ciphertext.includes('Opak Ketan'),
    false,
    'Ciphertext must not leak plaintext'
  );

  const wrongRestore = await handleApiRequest(
    makeReq('/api/admin/backup/import', {
      method: 'POST',
      cookie: sessionCookie,
      body: { passphrase: 'SalahPassword123', backup },
    })
  );
  assert.equal(wrongRestore.status, 400);

  // 8. Audit logs recorded SHA-256 hashes
  const auditRes = await handleApiRequest(
    makeReq('/api/admin/audit-logs', { cookie: sessionCookie })
  );
  assert.equal(auditRes.status, 200);
  const { logs } = (await auditRes.json()) as { logs: AuditLogEntry[] };
  assert.ok(logs.length >= 3);
  assert.equal(logs[0].payloadSha256.length, 64);
});
