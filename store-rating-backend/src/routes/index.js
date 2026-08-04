const express = require('express');
const userController = require('../controllers/user.controller');
const { authMiddleware, requireRole } = require('../middlewares/auth.middleware');
const ROLES = require('../constants/roles.constant');

const router = express.Router();

const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const storeRoutes = require('./store.routes');
const ratingRoutes = require('./rating.routes');
const profileRoutes = require('./profile.routes');

module.exports = function routes() {
  // All API routes are versioned under /v1
  router.use('/v1/auth', authRoutes);
  router.use('/v1/users', userRoutes);
  router.use('/v1/stores', storeRoutes);
  router.use('/v1/ratings', ratingRoutes);
  router.use('/v1/profile', profileRoutes);

  // Admin dashboard is mounted on the user controller
  router.get(
    '/v1/admin/dashboard',
    authMiddleware,
    requireRole(ROLES.ADMIN),
    userController.getDashboard,
  );

  return router;
};
