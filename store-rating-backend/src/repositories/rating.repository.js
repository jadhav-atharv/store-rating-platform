const { Rating, User } = require('../database/models');

class RatingRepository {
  /**
   * Find an existing rating for a user+store pair.
   *
   * @param {number} userId
   * @param {number} storeId
   * @returns {Promise<Rating|null>}
   */
  async findByUserAndStore(userId, storeId) {
    return Rating.findOne({ where: { userId, storeId } });
  }

  /**
   * Submit or update a rating.
   * Enforces the one-rating-per-user-per-store rule:
   *  - If a rating exists for this user+store, update it.
   *  - Otherwise, create a new one.
   *
   * @param {number} userId
   * @param {number} storeId
   * @param {number} rating - Integer 1–5
   * @returns {Promise<{ rating: Rating, isNew: boolean }>}
   */
  async upsert(userId, storeId, rating) {
    const existing = await this.findByUserAndStore(userId, storeId);

    if (existing) {
      existing.rating = rating;
      await existing.save();
      return { rating: existing, isNew: false };
    }

    const created = await Rating.create({ userId, storeId, rating });
    return { rating: created, isNew: true };
  }

  /**
   * Get all ratings for a specific store, including the rater's name/email.
   *
   * @param {number} storeId
   * @returns {Promise<Rating[]>}
   */
  async findAllByStore(storeId) {
    return Rating.findAll({
      where: { storeId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email'],
        },
      ],
      order: [['created_at', 'DESC']],
    });
  }
}

module.exports = new RatingRepository();
