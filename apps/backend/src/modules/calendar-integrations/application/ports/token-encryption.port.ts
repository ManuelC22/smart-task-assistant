export interface ITokenEncryptionPort {
  encrypt(plaintext: string): string;
  decrypt(ciphertext: string): string;
}

export const TOKEN_ENCRYPTION_PORT = Symbol('ITokenEncryptionPort');
