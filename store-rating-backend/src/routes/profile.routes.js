const express = require('express');
const profileController = require('../controllers/profile.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { nameRule, addressRule } = require('../validators/auth.validator');
const upload = require('../middlewares/upload.middleware');

const profileRouter = express.Router();

// All profile routes require authentication
profileRouter.use(authMiddleware);

const updateProfileValidator = [nameRule, addressRule];

/**
 * GET /api/v1/profile
 * Get logged-in user's profile
 */
profileRouter.get('/', profileController.getProfile);

/**
 * PUT /api/v1/profile
 * Update logged-in user's name and address
 */
profileRouter.put(
  '/',
  updateProfileValidator,
  validate,
  profileController.updateProfile
);

/**
 * PUT /api/v1/profile/password
 * Update logged-in user's password
 * Body: { payload: "<encrypted { currentPassword, newPassword }>" }
 */
profileRouter.put('/password', profileController.updatePassword);

/**
 * POST /api/v1/profile/image
 * Upload/update profile image
 */
profileRouter.post('/image', upload.single('image'), profileController.uploadImage);

module.exports = profileRouter;
