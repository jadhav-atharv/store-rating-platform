const storeService = require('../services/store.service');
const { responseHandler } = require('../helpers/response.helper');
const MESSAGES = require('../constants/message.constant');
const statusCodes = require('../constants/status-code.constant');
const asyncHandler = require('../utils/asyncHandler');
const { buildPaginationQuery, buildMeta } = require('../utils/pagination');

class StoreController {
  /**
   * GET /api/v1/stores
   * Public (authenticated). Supports ?page, ?limit, ?sortBy, ?order, ?name, ?address
   * Normal user gets their own submitted rating per store in the response.
   */
  getAllStores = asyncHandler(async (req, res) => {
    const { page, limit, sortBy, order, name, address } = req.query;

    const queryOptions = buildPaginationQuery({
      resource: 'stores',
      page,
      limit,
      sortBy,
      order,
      filters: { name, address },
    });

    // Pass userId so the repository can include user's own rating per store
    const userId = req.user?.id || null;
    const { rows, count } = await storeService.getAllStores(queryOptions, userId);

    return responseHandler(
      res,
      statusCodes.OK,
      MESSAGES.STORE.STORES_FETCHED,
      rows,
      null,
      buildMeta({ page: queryOptions.page, limit: queryOptions.limit, total: count }),
    );
  });

  /**
   * GET /api/v1/stores/:id
   * Public (authenticated). Returns single store with average rating.
   */
  getStoreById = asyncHandler(async (req, res) => {
    const store = await storeService.getStoreById(req.params.id);
    return responseHandler(res, statusCodes.OK, MESSAGES.STORE.STORE_FOUND, store);
  });

  /**
   * POST /api/v1/stores
   * Admin or Store Owner. Body: { name, email, address, [ownerId] }
   */
  createStore = asyncHandler(async (req, res) => {
    const payload = { ...req.body };
    const userRole = req.user.role?.name;

    if (userRole === 'STORE_OWNER') {
      // Store owners always create stores under their own ID
      payload.ownerId = req.user.id;
    } else if (userRole === 'ADMIN' && !payload.ownerId) {
      // Admins MUST provide an ownerId
      const err = new Error('Admin must provide an ownerId when creating a store.');
      err.code = 'MISSING_OWNER_ID';
      throw err;
    }

    const store = await storeService.createStore(payload);
    return responseHandler(res, statusCodes.CREATED, MESSAGES.STORE.STORE_CREATED, store);
  });

  /**
   * PUT /api/v1/stores/:id
   * Admin or Store Owner. Update a store.
   */
  updateStore = asyncHandler(async (req, res) => {
    const payload = { ...req.body };
    const userRole = req.user.role?.name;
    const storeId = req.params.id;

    // Check ownership
    const existingStore = await storeService.getStoreById(storeId); // handles 404
    if (userRole === 'STORE_OWNER' && existingStore.ownerId !== req.user.id) {
      const err = new Error('You do not have permission to update this store.');
      err.status = statusCodes.FORBIDDEN;
      throw err;
    }

    if (userRole === 'STORE_OWNER') {
      // Force ownership to remain the same for store owners
      payload.ownerId = req.user.id;
    } else if (userRole === 'ADMIN' && !payload.ownerId) {
      // Admins MUST provide an ownerId
      const err = new Error('Admin must provide an ownerId when updating a store.');
      err.code = 'MISSING_OWNER_ID';
      throw err;
    }

    const store = await storeService.updateStore(storeId, payload);
    return responseHandler(res, statusCodes.OK, 'Store updated successfully', store);
  });

  /**
   * GET /api/v1/stores/owner/my-store
   * Store owner only. Returns their store(s) with list of raters + average.
   */
  getOwnerStores = asyncHandler(async (req, res) => {
    const stores = await storeService.getStoresByOwner(req.user.id);
    return responseHandler(res, statusCodes.OK, MESSAGES.STORE.STORES_FETCHED, stores);
  });

  /**
   * DELETE /api/v1/stores/:id
   * Admin or Store Owner. Delete a store.
   */
  deleteStore = asyncHandler(async (req, res) => {
    const userRole = req.user.role?.name;
    const storeId = req.params.id;

    // Check ownership
    const existingStore = await storeService.getStoreById(storeId);
    if (userRole === 'STORE_OWNER' && existingStore.ownerId !== req.user.id) {
      const err = new Error('You do not have permission to delete this store.');
      err.status = statusCodes.FORBIDDEN;
      throw err;
    }

    await storeService.deleteStore(storeId);
    return responseHandler(res, statusCodes.OK, 'Store deleted successfully');
  });
}

module.exports = new StoreController();
