const bcrypt = require('bcrypt');
const { checkEnvVariable } = require('./check-enviroment-varible.helper');

const SALT_ROUNDS = Number(checkEnvVariable('BCRYPT_SALT_ROUNDS'));

/**
 * Hash a plain text password.
 *
 * @async
 * @param {string} plainPassword - Plain text password.
 * @returns {Promise<string>} Hashed password.
 */
const hashPassword = async (plainPassword) => {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
};

/**
 * Compare a plain text password with a hashed password.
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
