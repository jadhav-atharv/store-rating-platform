const CryptoJS = require('crypto-js');
const { checkEnvVariable } = require('./check-enviroment-varible.helper');

/**
 * Encrypt any serializable JavaScript data using AES-256.
 *
 * Encryption approach:
 *   - Algorithm : AES (CBC mode, PKCS7 padding) via crypto-js
 *   - Key source: CRYPTO_SECRET_KEY environment variable (symmetric shared secret)
 *   - Scope     : Only sensitive endpoints (login, register, password update, admin user create)
 *   - Transport : Client sends  { payload: "<encryptedBase64>" }
 *                 Server returns plain JSON (TLS encrypts the transport layer)
 *
 * @param {Object|Array|string|number|boolean} data - Serializable value to encrypt.
 * @returns {string} Base64-encoded ciphertext.
 */
const encryptData = (data) => {
  try {
    return CryptoJS.AES.encrypt(
      JSON.stringify(data),
      checkEnvVariable('CRYPTO_SECRET_KEY'),
    ).toString();
  } catch (error) {
    throw new Error(`Encryption failed: ${error.message}`);
  }
};

/**
 * Decrypt an AES-256 encrypted base64 string.
 *
 * Expects the raw ciphertext string (NOT an object).
 * On sensitive endpoints the body arrives as { payload: "<ciphertext>" },
 * so callers should pass `req.body.payload` — NOT `req.body`.
 *
 * @param {string} cipherText - Base64-encoded ciphertext produced by encryptData.
 * @returns {*} Parsed JavaScript value.
 * @throws {Error} If decryption fails or the result is not valid JSON.
 */
const decryptData = (cipherText) => {
  if (typeof cipherText !== 'string' || !cipherText.trim()) {
    throw new Error('decryptData expects a non-empty ciphertext string.');
  }

  try {
    const bytes = CryptoJS.AES.decrypt(cipherText, checkEnvVariable('CRYPTO_SECRET_KEY'));
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);

    if (!decrypted) {
      throw new Error('Decrypted result is empty — possibly a wrong key or corrupted payload.');
    }

    return JSON.parse(decrypted);
  } catch (error) {
    throw new Error(`Decryption failed: ${error.message}`);
  }
};

module.exports = {
  encryptData,
  decryptData,
};
