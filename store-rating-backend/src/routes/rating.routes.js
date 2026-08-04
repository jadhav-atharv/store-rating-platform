const express = require('express');
const ratingController = require('../controllers/rating.controller');
const { authMiddleware, requireRole } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { submitRatingValidator } = require('../validators/rating.validator');
const ROLES = require('../constants/roles.constant');

const ratingRouter = express.Router();

// All rating routes require authentication
ratingRouter.use(authMiddleware);

/**
 * POST /api/v1/ratings
 * Normal user only. Submit or update a rating.
 * Body: { storeId: number, rating: number (1–5) }
 */
ratingRouter.post(
  '/',
  requireRole(ROLES.USER),
  submitRatingValidator,
  validate,
  ratingController.submitRating,
);

/**
 * GET /api/v1/ratings/store/:storeId
 * Store owner only. View all users who rated their store.
 */
ratingRouter.get(
  '/store/:storeId',
  requireRole(ROLES.STORE_OWNER),
  ratingController.getStoreRatings,
);

module.exports = ratingRouter;
