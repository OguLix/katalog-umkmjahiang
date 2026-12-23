import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PBKDF2_ITERATIONS,
  constantTimeEqualString,
  decryptAesGcm,
  decryptWithPassphrase,
  encryptAesGcm,
  encryptWithPassphrase,
  hashPassword,
  sha256Hex,
  signSessionJwt,
  verifyPassword,
  verifySessionJwt,
} from './crypto.ts';

const TEST_SECRET = 'jahiang-kkn130-test-secret-key-256bit-ready';

test('PBKDF2-HMAC-SHA512 hashes uniquely and verifies accurately', async () => {
  const hash1 = await hashPassword('DesaJahiang2026!');
  const hash2 = await hashPassword('DesaJahiang2026!');

  assert.notEqual(hash1, hash2, 'Random salt must produce distinct hashes');
  assert.ok(hash1.startsWith(`$pbkdf2-sha512$i=${PBKDF2_ITERATIONS}$`));

  assert.equal(await verifyPassword('DesaJahiang2026!', hash1), true);
  assert.equal(await verifyPassword('SalahPassword123', hash1), false);
  assert.equal(await verifyPassword('DesaJahiang2026!', `${hash1}x`), false);
});

test('HMAC-SHA256 JWT signs, verifies, and rejects tampering or expiry', async () => {
  const token = await signSessionJwt(
    {
      id: 'u-1',
      username: 'sekdes_jahiang',
      displayName: 'Sekretaris Desa',
      role: 'super_admin',
    },
    TEST_SECRET,
    3600
  );

  const claims = await verifySessionJwt(token, TEST_SECRET);
  assert.ok(claims);
  assert.equal(claims.usr, 'sekdes_jahiang');
  assert.equal(claims.role, 'super_admin');

  // Tamper payload
  const [h, p, s] = token.split('.');
  const tamperedToken = `${h}.${p.slice(0, -1)}A.${s}`;
  assert.equal(await verifySessionJwt(tamperedToken, TEST_SECRET), null);

  // Wrong secret
  assert.equal(
    await verifySessionJwt(token, 'wrong-secret-key-with-16-plus-chars'),
    null
  );

  // Expired token
  const expiredToken = await signSessionJwt(
    {
      id: 'u-1',
      username: 'sekdes_jahiang',
      displayName: 'Sekretaris Desa',
      role: 'super_admin',
    },
    TEST_SECRET,
    -10
  );
  assert.equal(await verifySessionJwt(expiredToken, TEST_SECRET), null);
});

test('AES-256-GCM encrypts with random IV and detects ciphertext or context tampering', async () => {
  const plaintext = 'Catatan verifikasi: NIB sedang diproses kecamatan';
  const c1 = await encryptAesGcm(plaintext, TEST_SECRET, 'umkm-note');
  const c2 = await encryptAesGcm(plaintext, TEST_SECRET, 'umkm-note');

  assert.notEqual(c1, c2, 'Random 12-byte IV must produce unique ciphertexts');
  assert.equal(await decryptAesGcm(c1, TEST_SECRET, 'umkm-note'), plaintext);

  // Wrong AAD context must fail authentication
  await assert.rejects(() => decryptAesGcm(c1, TEST_SECRET, 'wrong-context'));

  // Bit-flip tampering must fail GCM auth tag check
  const flipped =
    c1.slice(0, -2) + (c1.endsWith('AA') ? 'BB' : 'AA');
  await assert.rejects(() => decryptAesGcm(flipped, TEST_SECRET, 'umkm-note'));
});

test('Passphrase-based AES-256-GCM backup encryption roundtrips and blocks wrong passphrase', async () => {
  const jsonBackup = JSON.stringify([{ id: 'sale-pisang', harga: 15000 }]);
  const { salt, ciphertext } = await encryptWithPassphrase(
    jsonBackup,
    'KunciBackupDesa2026'
  );

  const restored = await decryptWithPassphrase(
    ciphertext,
    salt,
    'KunciBackupDesa2026'
  );
  assert.equal(restored, jsonBackup);

  await assert.rejects(() =>
    decryptWithPassphrase(ciphertext, salt, 'PassphraseSalah99')
  );
});

test('SHA-256 and constant-time string comparison behave deterministically', async () => {
  const digest = await sha256Hex('umkm-desa-jahiang');
  assert.equal(digest.length, 64);
  assert.equal(await constantTimeEqualString('rahasia123', 'rahasia123'), true);
  assert.equal(await constantTimeEqualString('rahasia123', 'rahasia124'), false);
});
