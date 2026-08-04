const { fn, col, literal } = require('sequelize');
const { Store, User, Rating, Role } = require('../database/models');

class StoreRepository {
  /**
   * Create a new store.
   *
   * @param {Object} payload - { name, email, address, ownerId }
   * @returns {Promise<Store>}
   */
  async create(payload) {
    return Store.create(payload);
  }

  /**
   * Find all stores with computed average rating, pagination and filtering.
   * Also returns the requesting user's own rating if userId is provided.
   *
   * Average rating is computed via SQL AVG() — no denormalised column to maintain.
   *
   * @param {Object} queryOptions - From buildPaginationQuery()
   * @param {number|null} [userId] - If provided, fetch this user's rating per store.
   * @returns {Promise<{ rows: Store[], count: number }>}
   */
  async findAll(queryOptions = {}, userId = null) {
    const { where, limit, offset } = queryOptions;

    // We need a raw query for COUNT + AVG with GROUP BY pagination
    const { rows, count } = await Store.findAndCountAll({
      where,
      attributes: {
        include: [
          // Computed average rating via SQL AVG
          [fn('AVG', col('ratings.rating')), 'average_rating'],
          // User's own rating for this store (NULL if none submitted)
          ...(userId
            ? [
                [
                  literal(
                    `(SELECT rating FROM ratings r2 WHERE r2.store_id = Store.id AND r2.user_id = ${parseInt(userId, 10)} LIMIT 1)`,
                  ),
                  'user_rating',
                ],
              ]
            : []),
        ],
      },
      include: [
        {
          model: Rating,
          as: 'ratings',
          attributes: [],
          required: false, // LEFT JOIN so stores with 0 ratings are included
        },
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email'],
          include: [{ model: Role, as: 'role', attributes: ['name'] }],
        },
      ],
      group: ['Store.id', 'owner.id', 'owner->role.id'],
      order: queryOptions.order || [['created_at', 'DESC']],
      limit,
      offset,
      subQuery: false, // Required when using GROUP BY with limit/offset
      distinct: true,
    });

    return { rows, count: count.length ?? count };
  }

  /**
   * Find a store by primary key with its owner.
   *
   * @param {number} id
   * @returns {Promise<Store|null>}
   */
  async findById(id) {
    return Store.findByPk(id, {
      attributes: {
        include: [[fn('AVG', col('ratings.rating')), 'average_rating']],
      },
      include: [
        { model: Rating, as: 'ratings', attributes: [], required: false },
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email'],
          include: [{ model: Role, as: 'role', attributes: ['name'] }],
        },
      ],
      group: ['Store.id', 'owner.id', 'owner->role.id'],
    });
  }

  /**
   * Find store by email.
   *
   * @param {string} email
   * @returns {Promise<Store|null>}
   */
  async findByEmail(email) {
    return Store.findOne({ where: { email } });
  }

  /**
   * Find all stores belonging to a specific owner.
   *
   * @param {number} ownerId
   * @returns {Promise<Store[]>}
   */
  async findByOwnerId(ownerId) {
    return Store.findAll({
      where: { ownerId },
      attributes: {
        include: [[fn('AVG', col('ratings.rating')), 'average_rating']],
      },
      include: [{ model: Rating, as: 'ratings', attributes: [], required: false }],
      group: ['Store.id'],
    });
  }

  /**
   * Delete a store by ID.
   *
   * @param {number} id
   * @returns {Promise<number>} Number of rows affected.
   */
  async delete(id) {
    return Store.destroy({ where: { id } });
  }
}

module.exports = new StoreRepository();
