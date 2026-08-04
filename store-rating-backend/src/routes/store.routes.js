const express = require('express');
const storeController = require('../controllers/store.controller');
const { authMiddleware, requireRole } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { createStoreValidator } = require('../validators/store.validator');
const ROLES = require('../constants/roles.constant');

const storeRouter = express.Router();

// All store routes require authentication
storeRouter.use(authMiddleware);

/**
 * GET /api/v1/stores/owner/my-store
 * Store owner only. Must come BEFORE /:id to avoid param collision.
 */
storeRouter.get('/owner/my-store', requireRole(ROLES.STORE_OWNER), storeController.getOwnerStores);

/**
 * GET /api/v1/stores
 * Any authenticated user. Paginated store list with avg rating + user's own rating.
 */
storeRouter.get('/', storeController.getAllStores);

/**
 * POST /api/v1/stores
 * Admin or Store Owner. Create a new store.
 */
storeRouter.post(
  '/',
  requireRole(ROLES.ADMIN, ROLES.STORE_OWNER),
  createStoreValidator,
  validate,
  storeController.createStore,
);

/**
 * PUT /api/v1/stores/:id
 * Admin or Store Owner. Update an existing store.
 */
storeRouter.put(
  '/:id',
  requireRole(ROLES.ADMIN, ROLES.STORE_OWNER),
  createStoreValidator, // reuse creation validation since it validates name, email, address
  validate,
  storeController.updateStore,
);

/**
 * GET /api/v1/stores/:id
 * Any authenticated user. Single store detail.
 */
storeRouter.get('/:id', storeController.getStoreById);

/**
 * DELETE /api/v1/stores/:id
 * Admin or Store Owner. Delete a store.
 */
storeRouter.delete(
  '/:id',
  requireRole(ROLES.ADMIN, ROLES.STORE_OWNER),
  storeController.deleteStore,
);

module.exports = storeRouter;
