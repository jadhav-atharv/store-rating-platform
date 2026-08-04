/**
 * Wraps an async route handler to eliminate repetitive try/catch boilerplate.
 * Any rejected promise is forwarded to Express's next(err) error handler.
 *
 * Usage:
 *   router.get('/path', asyncHandler(async (req, res) => { ... }));
 *
 * @param {Function} fn - Async Express route handler (req, res, next).
 * @returns {Function} Express middleware.
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
