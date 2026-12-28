import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

const ALGO = 'aes-256-gcm';

function resolveKey(keyHex?: string): Buffer {
  const hex = keyHex || process.env.FIELD_ENCRYPTION_KEY_HEX || '0'.repeat(64);
  const buf = Buffer.from(hex, 'hex');
  if (buf.length !== 32) {
    throw new Error('FIELD_ENCRYPTION_KEY_HEX must be a 64-character hex string (32 bytes).');
  }
  return buf;
}

/** Encrypts sensitive PII (e.g., scholar PAN, private notes) using AES-256-GCM. */
export function encryptField(plaintext: string, keyHex?: string): Buffer {
  const key = resolveKey(keyHex);
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGO, key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]);
}

/** Decrypts a Buffer produced by encryptField. */
export function decryptField(payload: Buffer, keyHex?: string): string {
  const key = resolveKey(keyHex);
  const iv = payload.subarray(0, 12);
  const tag = payload.subarray(12, 28);
  const ciphertext = payload.subarray(28);
  const decipher = createDecipheriv(ALGO, key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
}

export function sha256Hex(input: string): string {
  return createHash('sha256').update(input).digest('hex');
}
