const storeRepository = require('../repositories/store.repository');
const userRepository = require('../repositories/user.repository');
const ROLES = require('../constants/roles.constant');

class StoreService {
  /**
   * Create a new store (admin only).
   * Validates that the owner exists and has the STORE_OWNER role.
   *
   * @param {Object} payload - { name, email, address, ownerId }
   * @returns {Promise<Store>}
   * @throws {Error} If email taken, owner not found, or owner not a STORE_OWNER.
   */
  async createStore(payload) {
    const existing = await storeRepository.findByEmail(payload.email);
    if (existing) {
      const err = new Error('A store with this email already exists.');
      err.code = 'EMAIL_EXISTS';
      throw err;
    }

    const owner = await userRepository.findById(payload.ownerId);
    if (!owner) {
      const err = new Error('Store owner user not found.');
      err.code = 'OWNER_NOT_FOUND';
      throw err;
    }

    if (owner.role?.name !== ROLES.STORE_OWNER) {
      const err = new Error('The specified user does not have the STORE_OWNER role.');
      err.code = 'OWNER_WRONG_ROLE';
      throw err;
    }

    return storeRepository.create({
      name: payload.name,
      email: payload.email,
      address: payload.address,
      ownerId: payload.ownerId,
    });
  }

  /**
   * Get paginated store list.
   * Passes userId so each store row includes the user's own submitted rating.
   *
   * @param {Object} queryOptions - From buildPaginationQuery()
   * @param {number|null} [userId]
   * @returns {Promise<{ rows: Store[], count: number }>}
   */
  async getAllStores(queryOptions, userId = null) {
    return storeRepository.findAll(queryOptions, userId);
  }

  /**
   * Get a single store by ID.
   *
   * @param {number} id
   * @returns {Promise<Store>}
   * @throws {Error} If not found.
   */
  async getStoreById(id) {
    const store = await storeRepository.findById(id);
    if (!store) {
      const err = new Error('Store not found.');
      err.code = 'NOT_FOUND';
      throw err;
    }
    return store;
  }

  /**
   * Update an existing store
   * @param {number|string} id Store ID
   * @param {Object} data { name, email, address, ownerId }
   */
  async updateStore(id, data) {
    try {
      const store = await storeRepository.findById(id);
      if (!store) {
        const error = new Error('Store not found.');
        error.status = 404;
        throw error;
      }

      await store.update(data);
      return store;
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        const customError = new Error('A store with this email already exists.');
        customError.status = 409;
        throw customError;
      }
      throw error;
    }
  }

  /**
   * Get all stores belonging to a specific owner (for store-owner dashboard).
   *
   * @param {number} ownerId
   * @returns {Promise<Store[]>}
   */
  async getStoresByOwner(ownerId) {
    return storeRepository.findByOwnerId(ownerId);
  }

  /**
   * Delete a store by ID.
   *
   * @param {number} storeId
   * @returns {Promise<void>}
   */
  async deleteStore(storeId) {
    const store = await storeRepository.findById(storeId);
    if (!store) {
      const err = new Error('Store not found.');
      err.status = 404;
      throw err;
    }
    await storeRepository.delete(storeId);
  }
}

module.exports = new StoreService();
