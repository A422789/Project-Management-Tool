import { encryptSessionData, decryptSessionData } from '../../src/utils/sessionCrypto.js';

describe('Session Crypto Utility', () => {
  const secretKey = 'test-secret-key-1234567890123456';
  const originalData = JSON.stringify({ userId: '12345', role: 'admin' });

  test('should successfully encrypt and decrypt data back to the original value', () => {
    const encrypted = encryptSessionData(originalData, secretKey);
    expect(encrypted).toBeDefined();
    expect(encrypted).toContain(':');

    const decrypted = decryptSessionData(encrypted, secretKey);
    expect(decrypted).toBe(originalData);
  });

  test('should fail to decrypt with an incorrect secret key', () => {
    const encrypted = encryptSessionData(originalData, secretKey);
    const wrongSecret = 'wrong-secret-key-9876543210987654';

    expect(() => {
      decryptSessionData(encrypted, wrongSecret);
    }).toThrow();
  });

  test('should fail to decrypt corrupted encrypted data', () => {
    const corruptedData = 'badiv:badencryptedtext';
    expect(() => {
      decryptSessionData(corruptedData, secretKey);
    }).toThrow();
  });

  test('should fail to decrypt when data is not in the correct format', () => {
    const invalidFormat = 'completely-invalid-data-no-colon';
    expect(() => {
      decryptSessionData(invalidFormat, secretKey);
    }).toThrow();
  });
});
