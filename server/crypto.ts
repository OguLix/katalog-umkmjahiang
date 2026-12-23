/**
 * ============================================================================
 * MODUL KRIPTOGRAFI PORTABEL (100% W3C Web Crypto API / crypto.subtle)
 * ============================================================================
 * Berjalan identik di Vercel Functions (Node.js) dan Cloudflare Pages Functions
 * (Workers / workerd) tanpa dependensi native C++.
 *
 * Algoritma yang digunakan:
 * 1. Password Hashing  : PBKDF2-HMAC-SHA512 (100.000 iterasi + 16-byte CSPRNG salt)
 *                        Catatan: 100.000 adalah batas maksimum iterasi PBKDF2
 *                        pada runtime Cloudflare Workers (workerd).
 * 2. Session Token     : JWT HMAC-SHA256 (HS256) + verifikasi constant-time
 * 3. Enkripsi Data     : AES-256-GCM (12-byte CSPRNG IV + 128-bit auth tag + AAD)
 * 4. Integritas Audit  : SHA-256 digest
 */

import type { AdminRole, SessionClaims } from './types.ts';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

/** Maksimum iterasi PBKDF2 yang kompatibel dengan Cloudflare Workers & Node.js */
export const PBKDF2_ITERATIONS = 100_000;
const PBKDF2_SALT_BYTES = 16;
const PBKDF2_KEY_BITS = 512; // 64 bytes output dengan SHA-512
const AES_GCM_IV_BYTES = 12;
const AES_GCM_TAG_BITS = 128;

// ============================================================================
// 1. Utilitas Encoding Base64URL & Hex (Aman untuk payload besar)
// ============================================================================

export function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const sub = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...sub);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function base64UrlToBytes(b64url: string): Uint8Array {
  const normalized = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + '='.repeat(padLen);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export function bytesToHex(bytes: Uint8Array): string {
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

/** Konversi ke ArrayBuffer murni agar lolos strict TypeScript DOM BufferSource */
function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

// ============================================================================
// 2. Constant-Time Comparison & SHA-256 Integrity Hash
// ============================================================================

export async function sha256Bytes(input: string | Uint8Array): Promise<Uint8Array> {
  const data = typeof input === 'string' ? encoder.encode(input) : input;
  const digest = await crypto.subtle.digest('SHA-256', toArrayBuffer(data));
  return new Uint8Array(digest);
}

export async function sha256Hex(input: string | Uint8Array): Promise<string> {
  return bytesToHex(await sha256Bytes(input));
}

/**
 * Perbandingan waktu konstan (constant-time) untuk mencegah timing side-channel.
 */
export function constantTimeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.byteLength !== b.byteLength) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.byteLength; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

/**
 * Membandingkan dua string rahasia secara constant-time dengan meng-hash
 * keduanya ke SHA-256 terlebih dahulu agar panjang string tidak bocor.
 */
export async function constantTimeEqualString(a: string, b: string): Promise<boolean> {
  const [hashA, hashB] = await Promise.all([sha256Bytes(a), sha256Bytes(b)]);
  return constantTimeEqualBytes(hashA, hashB);
}

// ============================================================================
// 3. Password Hashing: PBKDF2-HMAC-SHA512
// ============================================================================

export async function hashPassword(
  password: string,
  iterations: number = PBKDF2_ITERATIONS
): Promise<string> {
  if (!password || password.length < 8) {
    throw new Error('Password minimal harus 8 karakter.');
  }
  if (iterations < 10_000 || iterations > 100_000) {
    throw new Error('Iterasi PBKDF2 harus berada di rentang 10.000 - 100.000.');
  }

  const salt = new Uint8Array(PBKDF2_SALT_BYTES);
  crypto.getRandomValues(salt);

  const baseKey = await crypto.subtle.importKey(
    'raw',
    toArrayBuffer(encoder.encode(password)),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations,
      hash: 'SHA-512',
    },
    baseKey,
    PBKDF2_KEY_BITS
  );

  const hashBytes = new Uint8Array(derivedBits);
  return `$pbkdf2-sha512$i=${iterations}$${bytesToBase64Url(salt)}$${bytesToBase64Url(hashBytes)}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  try {
    const parts = storedHash.split('$').filter(Boolean);
    if (parts.length !== 4 || parts[0] !== 'pbkdf2-sha512') {
      return false;
    }

    const iterMatch = /^i=(\d+)$/.exec(parts[1]);
    if (!iterMatch) return false;

    const iterations = Number(iterMatch[1]);
    if (!Number.isInteger(iterations) || iterations < 10_000 || iterations > 100_000) {
      return false;
    }

    const salt = base64UrlToBytes(parts[2]);
    const expectedHash = base64UrlToBytes(parts[3]);
    if (salt.byteLength < 12 || expectedHash.byteLength !== PBKDF2_KEY_BITS / 8) {
      return false;
    }

    const baseKey = await crypto.subtle.importKey(
      'raw',
      toArrayBuffer(encoder.encode(password)),
      'PBKDF2',
      false,
      ['deriveBits']
    );

    const derivedBits = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: toArrayBuffer(salt),
        iterations,
        hash: 'SHA-512',
      },
      baseKey,
      expectedHash.byteLength * 8
    );

    return constantTimeEqualBytes(new Uint8Array(derivedBits), expectedHash);
  } catch {
    return false;
  }
}

// ============================================================================
// 4. Signed Session Token (JWT HMAC-SHA256 / HS256)
// ============================================================================

async function importHmacKey(secret: string): Promise<CryptoKey> {
  if (!secret || secret.length < 16) {
    throw new Error('AUTH_SECRET minimal harus 16 karakter.');
  }
  const keyBytes = await sha256Bytes(`jwt-hs256:${secret}`);
  return crypto.subtle.importKey(
    'raw',
    toArrayBuffer(keyBytes),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function signSessionJwt(
  user: { id: string; username: string; displayName: string; role: AdminRole },
  secret: string,
  ttlSeconds: number = 8 * 60 * 60
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const claims: SessionClaims = {
    sub: user.id,
    usr: user.username,
    name: user.displayName,
    role: user.role,
    iat: now,
    exp: now + ttlSeconds,
    jti: crypto.randomUUID(),
  };

  const headerB64 = bytesToBase64Url(
    encoder.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  );
  const payloadB64 = bytesToBase64Url(encoder.encode(JSON.stringify(claims)));
  const signingInput = `${headerB64}.${payloadB64}`;

  const key = await importHmacKey(secret);
  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    toArrayBuffer(encoder.encode(signingInput))
  );

  return `${signingInput}.${bytesToBase64Url(new Uint8Array(signature))}`;
}

export async function verifySessionJwt(
  token: string,
  secret: string
): Promise<SessionClaims | null> {
  try {
    const segments = token.split('.');
    if (segments.length !== 3) return null;

    const [headerB64, payloadB64, signatureB64] = segments;
    const headerJson = JSON.parse(
      decoder.decode(base64UrlToBytes(headerB64))
    ) as { alg?: string; typ?: string };

    // Tolak serangan alg:none atau algoritma selain HS256
    if (headerJson.alg !== 'HS256' || headerJson.typ !== 'JWT') {
      return null;
    }

    const key = await importHmacKey(secret);
    const signingInput = `${headerB64}.${payloadB64}`;
    const signatureBytes = base64UrlToBytes(signatureB64);

    const isValid = await crypto.subtle.verify(
      'HMAC',
      key,
      toArrayBuffer(signatureBytes),
      toArrayBuffer(encoder.encode(signingInput))
    );
    if (!isValid) return null;

    const claims = JSON.parse(
      decoder.decode(base64UrlToBytes(payloadB64))
    ) as SessionClaims;

    const now = Math.floor(Date.now() / 1000);
    if (
      typeof claims.sub !== 'string' ||
      typeof claims.usr !== 'string' ||
      (claims.role !== 'super_admin' && claims.role !== 'operator') ||
      typeof claims.exp !== 'number' ||
      claims.exp <= now
    ) {
      return null;
    }

    return claims;
  } catch {
    return null;
  }
}

// ============================================================================
// 5. Enkripsi Data Sensitif & Backup: AES-256-GCM (Authenticated Encryption)
// ============================================================================

async function deriveAesKeyFromSecret(secret: string): Promise<CryptoKey> {
  if (!secret || secret.length < 16) {
    throw new Error('Kunci enkripsi minimal harus 16 karakter.');
  }
  const keyMaterial = await sha256Bytes(`aes-256-gcm:umkm-jahiang:${secret}`);
  return crypto.subtle.importKey(
    'raw',
    toArrayBuffer(keyMaterial),
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

async function deriveAesKeyFromPassphrase(
  passphrase: string,
  salt: Uint8Array
): Promise<CryptoKey> {
  if (!passphrase || passphrase.length < 8) {
    throw new Error('Passphrase backup minimal harus 8 karakter.');
  }
  const baseKey = await crypto.subtle.importKey(
    'raw',
    toArrayBuffer(encoder.encode(passphrase)),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-512',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Mengenkripsi teks sensitif menggunakan AES-256-GCM dengan IV acak 12-byte
 * dan Associated Authenticated Data (context) agar ciphertext tidak dapat
 * dipindahkan antar konteks.
 */
export async function encryptAesGcm(
  plaintext: string,
  secret: string,
  context: string = 'default'
): Promise<string> {
  const key = await deriveAesKeyFromSecret(secret);
  const iv = new Uint8Array(AES_GCM_IV_BYTES);
  crypto.getRandomValues(iv);

  const encrypted = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: toArrayBuffer(iv),
      additionalData: toArrayBuffer(encoder.encode(context)),
      tagLength: AES_GCM_TAG_BITS,
    },
    key,
    toArrayBuffer(encoder.encode(plaintext))
  );

  return `v1.${bytesToBase64Url(iv)}.${bytesToBase64Url(new Uint8Array(encrypted))}`;
}

export async function decryptAesGcm(
  envelope: string,
  secret: string,
  context: string = 'default'
): Promise<string> {
  const parts = envelope.split('.');
  if (parts.length !== 3 || parts[0] !== 'v1') {
    throw new Error('Format ciphertext AES-GCM tidak valid.');
  }

  const iv = base64UrlToBytes(parts[1]);
  const ciphertext = base64UrlToBytes(parts[2]);
  if (iv.byteLength !== AES_GCM_IV_BYTES || ciphertext.byteLength < 16) {
    throw new Error('Parameter IV atau auth tag AES-GCM rusak.');
  }

  const key = await deriveAesKeyFromSecret(secret);
  const decrypted = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: toArrayBuffer(iv),
      additionalData: toArrayBuffer(encoder.encode(context)),
      tagLength: AES_GCM_TAG_BITS,
    },
    key,
    toArrayBuffer(ciphertext)
  );

  return decoder.decode(decrypted);
}

/**
 * Enkripsi backup portabel berbasis passphrase pengguna (PBKDF2-SHA512 -> AES-256-GCM).
 */
export async function encryptWithPassphrase(
  plaintext: string,
  passphrase: string,
  context: string = 'backup-v1'
): Promise<{ salt: string; ciphertext: string }> {
  const salt = new Uint8Array(PBKDF2_SALT_BYTES);
  crypto.getRandomValues(salt);
  const iv = new Uint8Array(AES_GCM_IV_BYTES);
  crypto.getRandomValues(iv);

  const key = await deriveAesKeyFromPassphrase(passphrase, salt);
  const encrypted = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: toArrayBuffer(iv),
      additionalData: toArrayBuffer(encoder.encode(context)),
      tagLength: AES_GCM_TAG_BITS,
    },
    key,
    toArrayBuffer(encoder.encode(plaintext))
  );

  return {
    salt: bytesToBase64Url(salt),
    ciphertext: `v1.${bytesToBase64Url(iv)}.${bytesToBase64Url(new Uint8Array(encrypted))}`,
  };
}

export async function decryptWithPassphrase(
  ciphertextEnvelope: string,
  saltB64: string,
  passphrase: string,
  context: string = 'backup-v1'
): Promise<string> {
  const parts = ciphertextEnvelope.split('.');
  if (parts.length !== 3 || parts[0] !== 'v1') {
    throw new Error('Format file backup terenkripsi tidak valid.');
  }

  const salt = base64UrlToBytes(saltB64);
  const iv = base64UrlToBytes(parts[1]);
  const ciphertext = base64UrlToBytes(parts[2]);

  const key = await deriveAesKeyFromPassphrase(passphrase, salt);
  const decrypted = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: toArrayBuffer(iv),
      additionalData: toArrayBuffer(encoder.encode(context)),
      tagLength: AES_GCM_TAG_BITS,
    },
    key,
    toArrayBuffer(ciphertext)
  );

  return decoder.decode(decrypted);
}
