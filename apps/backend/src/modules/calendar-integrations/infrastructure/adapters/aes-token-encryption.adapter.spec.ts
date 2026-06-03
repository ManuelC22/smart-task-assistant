import { AesTokenEncryptionAdapter } from './aes-token-encryption.adapter';
import { ConfigService } from '@nestjs/config';

describe('AesTokenEncryptionAdapter', () => {
  const hexKey = 'a'.repeat(64); // 32 bytes as hex
  let adapter: AesTokenEncryptionAdapter;

  beforeEach(() => {
    const configService = { getOrThrow: () => hexKey } as unknown as ConfigService;
    adapter = new AesTokenEncryptionAdapter(configService);
  });

  it('encrypts and decrypts a token correctly', () => {
    const token = 'ya29.google-access-token-example';
    const encrypted = adapter.encrypt(token);
    expect(encrypted).not.toBe(token);
    expect(adapter.decrypt(encrypted)).toBe(token);
  });

  it('produces different ciphertexts for same plaintext (random IV)', () => {
    const token = 'same-token';
    const enc1 = adapter.encrypt(token);
    const enc2 = adapter.encrypt(token);
    expect(enc1).not.toBe(enc2);
  });

  it('decrypts both different ciphertexts to same plaintext', () => {
    const token = 'same-token';
    const enc1 = adapter.encrypt(token);
    const enc2 = adapter.encrypt(token);
    expect(adapter.decrypt(enc1)).toBe(token);
    expect(adapter.decrypt(enc2)).toBe(token);
  });

  it('throws on tampered ciphertext', () => {
    const token = 'secure-token';
    const encrypted = adapter.encrypt(token);
    const buf = Buffer.from(encrypted, 'base64');
    buf[buf.length - 1] ^= 0xff;
    expect(() => adapter.decrypt(buf.toString('base64'))).toThrow();
  });
});
