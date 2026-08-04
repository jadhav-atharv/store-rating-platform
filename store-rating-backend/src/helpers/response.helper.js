/**
 * Send a standardized API response.
 *
 * Response shape:
 *   { statusCode, message, data, error, meta }
 *
 * NOTE: Auto-encryption has been intentionally removed.
 * Only encrypt response data when the endpoint semantically requires it
 * (currently none — the JWT is opaque, and TLS covers transit security).
 * Use the encryptData helper explicitly in the controller if ever needed.
 *
 * @param {import("express").Response} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Response message
 * @param {*} [data=null] - Response data payload
 * @param {*} [error=null] - Error details (string or object)
 * @param {Object|null} [meta=null] - Pagination or other metadata
 * @returns {import("express").Response}
 */
const responseHandler = (res, statusCode, message, data = null, error = null, meta = null) => {
  return res.status(statusCode).json({
    statusCode,
    message,
    data,
    error,
    meta,
  });
};

module.exports = { responseHandler };
