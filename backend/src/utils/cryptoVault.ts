import crypto from 'crypto';

const MASTER_SECRET = process.env.ENCRYPTION_KEY || process.env.JWT_SECRET || 'super_secret_jwt_key_yc_portfolio_2026_secure';
const KEY_BYTES = crypto.createHash('sha256').update(MASTER_SECRET).digest();
const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12; // 96 bits for GCM
const AUTH_TAG_LENGTH = 16; // 128-bit tag: a shorter (truncated) tag must never be accepted

export interface EncryptedPayload {
  encrypted: string;
  keyMask: string;
}

/**
 * Mask an API key showing only prefix and the last 4 characters.
 * e.g., "sk-or-v1-abcdef1234567890" -> "sk-or-v1-...7890"
 */
export function maskApiKey(rawKey: string): string {
  if (!rawKey || typeof rawKey !== 'string') return '';
  const trimmed = rawKey.trim();
  if (trimmed.length <= 8) {
    return '••••' + trimmed.slice(-2);
  }
  let prefix = '';
  if (trimmed.startsWith('sk-or-v1-')) {
    prefix = 'sk-or-v1-';
  } else if (trimmed.startsWith('AIzaSy')) {
    prefix = trimmed.slice(0, 10);
  } else {
    prefix = trimmed.slice(0, 4);
  }
  const suffix = trimmed.slice(-4);
  return `${prefix}...${suffix}`;
}

/**
 * Encrypt a plain-text API key or sensitive secret using AES-256-GCM.
 * Output format: "iv_hex:auth_tag_hex:ciphertext_hex"
 */
export function encryptSecret(plainText: string): string {
  if (!plainText) return '';
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY_BYTES, iv, { authTagLength: AUTH_TAG_LENGTH });
  
  let encrypted = cipher.update(plainText, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');

  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

/**
 * Decrypt an AES-256-GCM encrypted string.
 */
export function decryptSecret(encryptedPayload: string): string {
  if (!encryptedPayload) return '';
  const parts = encryptedPayload.split(':');
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted payload format. Expected iv:authTag:ciphertext');
  }

  const [ivHex, authTagHex, cipherTextHex] = parts;
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  if (iv.length !== IV_LENGTH || authTag.length !== AUTH_TAG_LENGTH) {
    throw new Error('Invalid encrypted payload: unexpected IV or authentication tag length');
  }

  const decipher = crypto.createDecipheriv(ALGORITHM, KEY_BYTES, iv, { authTagLength: AUTH_TAG_LENGTH });
  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(cipherTextHex, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}
