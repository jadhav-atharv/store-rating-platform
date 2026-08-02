/**
 * Send a standardized API response.
 *
 * @param {import("express").Response} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Response message
 * @param {*} [data=null] - Response data
 * @param {*} [error=null] - Error details
 * @param {Object|null} [meta=null] - Pagination or metadata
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

module.exports = responseHandler;
