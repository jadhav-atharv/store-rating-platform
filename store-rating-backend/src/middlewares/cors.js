const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const routes = require('../routes/index');

/**
 * Auth-route rate limiter.
 * Limits login/register to 20 requests per 15 minutes per IP
 * to mitigate brute-force attacks.
 */
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    statusCode: 429,
    message: 'Too many requests from this IP. Please try again after 15 minutes.',
    data: null,
    error: 'RATE_LIMIT_EXCEEDED',
  },
});

/**
 * Configure and attach all application-level middleware.
 *
 * @param {import("express").Application} app
 */
function setupMiddlewares(app) {
  // Security headers (HSTS, X-Frame-Options, CSP, etc.)
  app.use(helmet());

  // CORS — allow only the frontend origin
  const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',');

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (server-to-server, curl)
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`CORS: origin ${origin} not allowed.`));
      },
      credentials: true,
    }),
  );

  // Body parsers — limit set to 10 kb (was 50 mb — excessive and a DoS risk)
  app.use(express.urlencoded({ extended: true, limit: '10kb' }));
  app.use(
    express.json({
      limit: '10kb',
      type: (req) => {
        if (req.method === 'GET') return false;
        if (req.headers['content-type']?.includes('multipart/form-data')) return false;
        return true;
      },
    }),
  );

  // Apply rate limiter only to auth endpoints
  app.use('/api/v1/auth', authRateLimiter);

  // Mount versioned API routes
  app.use('/api', routes());
}

module.exports = { setupMiddlewares };
