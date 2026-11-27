import { describe, it, expect } from 'vitest';
import { encryptSecret, decryptSecret, maskApiKey } from '../../backend/src/utils/cryptoVault';

describe('AES-256-GCM CryptoVault & Key Masking', () => {
  it('should mask API keys displaying only prefix and last 4 chars', () => {
    expect(maskApiKey('sk-or-v1-abcdef1234567890')).toBe('sk-or-v1-...7890');
    expect(maskApiKey('AIzaSyDxyz1234567890abcd')).toBe('AIzaSyDxyz...abcd');
    expect(maskApiKey('12345678')).toBe('••••78');
    expect(maskApiKey('')).toBe('');
  });

  it('should encrypt and decrypt secrets losslessly via AES-256-GCM', () => {
    const originalKey = 'sk-or-v1-test-secret-key-12345-very-secure';
    const encrypted = encryptSecret(originalKey);

    expect(encrypted).not.toBe(originalKey);
    expect(encrypted.split(':')).toHaveLength(3); // iv:authTag:ciphertext

    const decrypted = decryptSecret(encrypted);
    expect(decrypted).toBe(originalKey);
  });

  it('should fail cleanly when decrypting tampered or invalid payload', () => {
    expect(() => decryptSecret('invalid-payload')).toThrow('Invalid encrypted payload format');

    const valid = encryptSecret('test-secret');
    const parts = valid.split(':');
    // Tamper with the ciphertext
    const tampered = `${parts[0]}:${parts[1]}:deadbeef`;

    expect(() => decryptSecret(tampered)).toThrow();
  });
});
