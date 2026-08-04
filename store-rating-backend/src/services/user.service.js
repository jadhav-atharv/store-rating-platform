const userRepository = require('../repositories/user.repository');
const { Role } = require('../database/models');
const { hashPassword, comparePassword } = require('../helpers/password-encryption.helper');
const { generateToken } = require('../utils/jwt');
const ROLES = require('../constants/roles.constant');

class UserService {
  /**
   * Register a new normal user (public signup).
   * Role is always forced to USER — clients cannot self-assign admin/owner.
   *
   * @param {Object} payload - { name, email, password, address }
   * @returns {Promise<{ token: string, user: Object }>}
   * @throws {Error} If email already exists.
   */
  async signup(payload) {
    const existing = await userRepository.findByEmail(payload.email);
    if (existing) {
      const err = new Error('Email already exists.');
      err.code = 'EMAIL_EXISTS';
      throw err;
    }

    // Find the USER role to get its ID
    const userRole = await Role.findOne({ where: { name: ROLES.USER } });
    if (!userRole) throw new Error('USER role not found in database. Run seeders first.');

    const hashedPassword = await hashPassword(payload.password);

    const user = await userRepository.create({
      name: payload.name,
      email: payload.email,
      password: hashedPassword,
      address: payload.address,
      roleId: userRole.id,
    });

    const token = generateToken({ id: user.id, role: ROLES.USER });

    const userData = user.toJSON();
    delete userData.password;

    return { token, user: userData };
  }

  /**
   * Authenticate a user and return a JWT.
   *
   * @param {Object} payload - { email, password }
   * @returns {Promise<{ token: string, user: Object }>}
   * @throws {Error} If credentials are invalid.
   */
  async login(payload) {
    const user = await userRepository.findByEmail(payload.email);

    if (!user) {
      const err = new Error('Invalid email or password.');
      err.code = 'INVALID_CREDENTIALS';
      throw err;
    }

    const matched = await comparePassword(payload.password, user.password);
    if (!matched) {
      const err = new Error('Invalid email or password.');
      err.code = 'INVALID_CREDENTIALS';
      throw err;
    }

    // Include role in JWT so middleware can authorize without extra DB hits
    const token = generateToken({ id: user.id, role: user.role?.name });

    const userData = user.toJSON();
    delete userData.password;

    return { token, user: userData };
  }

  /**
   * Get a single user by ID with role info.
   * If the user is a store owner, also calculates average rating of their store.
   *
   * @param {number} id
   * @returns {Promise<Object>}
   * @throws {Error} If user not found.
   */
  async getUserById(id) {
    const user = await userRepository.findById(id);
    if (!user) {
      const err = new Error('User not found.');
      err.code = 'NOT_FOUND';
      throw err;
    }

    const userData = user.toJSON();

    // If store owner, fetch average rating of their store(s)
    if (userData.role?.name === ROLES.STORE_OWNER) {
      const storeRepository = require('../repositories/store.repository');
      const stores = await storeRepository.findByOwnerId(id);
      userData.stores = stores.map((s) => s.toJSON());
    }

    return userData;
  }

  /**
   * Get all users with pagination, sorting, and filtering (admin only).
   *
   * @param {Object} queryOptions - From buildPaginationQuery()
   * @param {Object} [roleFilter]  - Optional { name: 'ADMIN' } etc.
   * @returns {Promise<{ rows: User[], count: number }>}
   */
  async getAllUsers(queryOptions, roleFilter) {
    return userRepository.findAll(queryOptions, roleFilter);
  }

  /**
   * Admin creates a user with any role.
   *
   * @param {Object} payload - { name, email, password, address, role }
   * @returns {Promise<Object>} Created user (without password).
   * @throws {Error} If email already exists or role is invalid.
   */
  async createUserByAdmin(payload) {
    const existing = await userRepository.findByEmail(payload.email);
    if (existing) {
      const err = new Error('Email already exists.');
      err.code = 'EMAIL_EXISTS';
      throw err;
    }

    const role = await Role.findOne({ where: { name: payload.role.toUpperCase() } });
    if (!role) {
      const err = new Error(`Role "${payload.role}" not found.`);
      err.code = 'INVALID_ROLE';
      throw err;
    }

    const hashedPassword = await hashPassword(payload.password);
    const user = await userRepository.create({
      name: payload.name,
      email: payload.email,
      password: hashedPassword,
      address: payload.address,
      roleId: role.id,
    });

    const userData = user.toJSON();
    delete userData.password;
    return userData;
  }

  /**
   * Change a user's password.
   *
   * @param {number} userId
   * @param {string} currentPassword
   * @param {string} newPassword
   * @returns {Promise<void>}
   * @throws {Error} If current password is wrong or user not found.
   */
  async changePassword(userId, currentPassword, newPassword) {
    const user = await userRepository.findByIdWithPassword(userId);
    if (!user) {
      const err = new Error('User not found.');
      err.code = 'NOT_FOUND';
      throw err;
    }

    const matched = await comparePassword(currentPassword, user.password);
    if (!matched) {
      const err = new Error('Current password is incorrect.');
      err.code = 'WRONG_PASSWORD';
      throw err;
    }

    const hashedPassword = await hashPassword(newPassword);
    await userRepository.updatePassword(userId, hashedPassword);
  }

  /**
   * Get platform-level statistics (admin dashboard).
   *
   * @returns {Promise<{ totalUsers: number, totalStores: number, totalRatings: number }>}
   */
  async getDashboardStats() {
    const { User, Store, Rating } = require('../database/models');
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      User.count(),
      Store.count(),
      Rating.count(),
    ]);
    return { totalUsers, totalStores, totalRatings };
  }

  /**
   * Delete a user by ID.
   * Also deletes their stores first if they are a STORE_OWNER to satisfy FK constraints.
   *
   * @param {number} userId
   * @returns {Promise<void>}
   */
  async deleteUser(userId) {
    const user = await userRepository.findById(userId);
    if (!user) {
      const err = new Error('User not found.');
      err.status = 404;
      throw err;
    }

    // If store owner, delete stores first
    if (user.role?.name === ROLES.STORE_OWNER) {
      const storeRepository = require('../repositories/store.repository');
      const stores = await storeRepository.findByOwnerId(userId);
      for (const store of stores) {
        await storeRepository.delete(store.id);
      }
    }

    await userRepository.delete(userId);
  }
}

module.exports = new UserService();
