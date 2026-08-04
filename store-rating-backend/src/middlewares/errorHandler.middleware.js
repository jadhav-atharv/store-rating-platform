const { UniqueConstraintError, ValidationError } = require('sequelize');
const { responseHandler } = require('../helpers/response.helper');
const statusCodes = require('../constants/status-code.constant');
const MESSAGES = require('../constants/message.constant');

/**
 * Centralized Express error handler.
 * Must be registered LAST (after all routes) with four arguments.
 *
 * Handles:
 *  - Sequelize UniqueConstraintError → 409 Conflict
 *  - Sequelize ValidationError       → 400 Bad Request
 *  - Generic Error                   → 500 Internal Server Error
 *
 * @param {Error} err
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {Function} next
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err.message);

  if (err instanceof UniqueConstraintError) {
    return responseHandler(
      res,
      statusCodes.CONFLICT,
      'A record with this value already exists.',
      null,
      err.errors?.map((e) => ({ field: e.path, message: e.message })),
    );
  }

  if (err instanceof ValidationError) {
    return responseHandler(
      res,
      statusCodes.BAD_REQUEST,
      MESSAGES.COMMON.VALIDATION_ERROR,
      null,
      err.errors?.map((e) => ({ field: e.path, message: e.message })),
    );
  }

  // Decryption / payload errors
  if (err.message?.startsWith('Decryption failed') || err.message?.startsWith('decryptData')) {
    return responseHandler(
      res,
      statusCodes.BAD_REQUEST,
      MESSAGES.AUTH.INVALID_PAYLOAD,
      null,
      err.message,
    );
  }

  return responseHandler(
    res,
    statusCodes.INTERNAL_SERVER_ERROR,
    MESSAGES.COMMON.SOMETHING_WENT_WRONG,
    null,
    process.env.NODE_ENV === 'development' ? err.message : undefined,
  );
};

module.exports = errorHandler;
