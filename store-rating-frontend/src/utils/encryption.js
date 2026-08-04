import CryptoJS from 'crypto-js';

const SECRET_KEY = import.meta.env.VITE_CRYPTO_SECRET_KEY;

if (!SECRET_KEY) {
  console.error('VITE_CRYPTO_SECRET_KEY is missing from environment variables.');
}

/**
 * Encrypt any serializable JavaScript data.
 * @param {Object|Array|string|number|boolean} data
 * @returns {string} Base64-encoded ciphertext
 */
export const encryptData = (data) => {
  try {
    return CryptoJS.AES.encrypt(JSON.stringify(data), SECRET_KEY).toString();
  } catch (error) {
    console.error('Encryption failed:', error);
    throw new Error('Failed to encrypt data before sending.', { cause: error });
  }
};

/**
 * Decrypt an AES-256 encrypted base64 string.
 * @param {string} cipherText
 * @returns {*} Parsed JavaScript value
 */
export const decryptData = (cipherText) => {
  if (typeof cipherText !== 'string' || !cipherText.trim()) {
    throw new Error('Invalid ciphertext.');
  }

  try {
    const bytes = CryptoJS.AES.decrypt(cipherText, SECRET_KEY);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);

    if (!decrypted) {
      throw new Error('Decryption resulted in empty string.');
    }

    return JSON.parse(decrypted);
  } catch (error) {
    console.error('Decryption failed:', error);
    throw new Error('Failed to decrypt received data.', { cause: error });
  }
};
