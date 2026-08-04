const bcrypt = require('bcrypt');
const { checkEnvVariable } = require('./check-enviroment-varible.helper');

/**
 * Get bcrypt salt rounds from environment.
 * Read lazily (inside function) to ensure dotenv has already been loaded
 * before this module is first used.
 *
 * @returns {number}
 */
const getSaltRounds = () => Number(checkEnvVariable('BCRYPT_SALT_ROUNDS'));

/**
 * Hash a plain text password using bcrypt (min 10 salt rounds enforced).
 *
 * @async
 * @param {string} plainPassword - Plain text password.
 * @returns {Promise<string>} Hashed password.
 */
const hashPassword = async (plainPassword) => {
  const rounds = Math.max(getSaltRounds(), 10); // never allow < 10 rounds
  return bcrypt.hash(plainPassword, rounds);
};

/**
 * Compare a plain text password with a bcrypt hash.
 *
 * @async
 * @param {string} plainPassword - Plain text password.
 * @param {string} hashedPassword - Hashed password from database.
 * @returns {Promise<boolean>} True if passwords match.
 */
const comparePassword = async (plainPassword, hashedPassword) => {
  return bcrypt.compare(plainPassword, hashedPassword);
};

module.exports = {
  hashPassword,
  comparePassword,
};
