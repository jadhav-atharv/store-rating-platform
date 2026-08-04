const { User, Role } = require('../database/models');

class UserRepository {
  /**
   * Find user by email (includes password for auth comparisons).
   *
   * @param {string} email
   * @returns {Promise<User|null>}
   */
  async findByEmail(email) {
    return User.scope('withPassword').findOne({
      where: { email },
      include: [{ model: Role, as: 'role', attributes: ['id', 'name'] }],
    });
  }

  /**
   * Find user by primary key (excludes password by default scope).
   *
   * @param {number} id
   * @returns {Promise<User|null>}
   */
  async findById(id) {
    return User.findByPk(id, {
      include: [{ model: Role, as: 'role', attributes: ['id', 'name'] }],
    });
  }

  /**
   * Find user by ID including their hashed password (for password verification).
   *
   * @param {number} id
   * @returns {Promise<User|null>}
   */
  async findByIdWithPassword(id) {
    return User.scope('withPassword').findByPk(id, {
      include: [{ model: Role, as: 'role', attributes: ['id', 'name'] }],
    });
  }

  /**
   * Create a new user.
   *
   * @param {Object} payload - { name, email, password, address, roleId }
   * @returns {Promise<User>}
   */
  async create(payload) {
    return User.create(payload);
  }

  /**
   * Get all users with sorting, filtering and pagination.
   * Joins with Role for filtering by role name.
   *
   * @param {Object} queryOptions - From buildPaginationQuery()
   * @param {Object} [roleFilter] - Optional role filter: { name: 'ADMIN' }
   * @returns {Promise<{ rows: User[], count: number }>}
   */
  async findAll(queryOptions = {}, roleFilter = null) {
    const includeRole = {
      model: Role,
      as: 'role',
      attributes: ['id', 'name'],
      ...(roleFilter ? { where: roleFilter } : {}),
    };

    return User.findAndCountAll({
      ...queryOptions,
      include: [includeRole],
      distinct: true, // Avoid count inflation from JOIN
    });
  }

  /**
   * Update a user's profile fields (never updates password here).
   *
   * @param {number} id
   * @param {Object} payload
   * @returns {Promise<User|null>}
   */
  async updateProfile(id, payload) {
    const user = await User.findByPk(id);
    if (!user) return null;
    return user.update(payload);
  }

  /**
   * Update a user's hashed password.
   *
   * @param {number} id
   * @param {string} hashedPassword
   * @returns {Promise<User|null>}
   */
  async updatePassword(id, hashedPassword) {
    const user = await User.scope('withPassword').findByPk(id);
    if (!user) return null;
    user.password = hashedPassword;
    await user.save();
    return user;
  }

  /**
   * Delete a user by ID.
   *
   * @param {number} id
   * @returns {Promise<number>} Number of rows affected.
   */
  async delete(id) {
    return User.destroy({ where: { id } });
  }
}

module.exports = new UserRepository();
