const jwt = require('jsonwebtoken');
const { checkEnvVariable } = require('../helpers/check-enviroment-varible.helper');

/**
 * Generate a signed JWT.
 *
 * Always includes `id` and `role` in the payload so role-based middleware
 * can authorise without an extra DB round-trip.
 *
 * @param {{ id: number|string, role: string }} payload
 * @returns {string} Signed JWT string.
 */
const generateToken = (payload) => {
  return jwt.sign(payload, checkEnvVariable('JWT_SECRET'), {
    expiresIn: checkEnvVariable('JWT_EXPIRES'),
  });
};

/**
 * Verify and decode a JWT string.
 *
 * @param {string} token
 * @returns {Object} Decoded payload.
 * @throws {JsonWebTokenError|TokenExpiredError}
 */
const verifyToken = (token) => {
  return jwt.verify(token, checkEnvVariable('JWT_SECRET'));
};

module.exports = {
  generateToken,
  verifyToken,
};
