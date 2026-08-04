const ratingRepository = require('../repositories/rating.repository');
const storeRepository = require('../repositories/store.repository');

class RatingService {
  /**
   * Submit a new rating or update the existing one for a user+store pair.
   * The one-rating-per-user-per-store constraint is enforced by the repository.
   *
   * @param {number} userId
   * @param {number} storeId
   * @param {number} rating - Integer 1–5
   * @returns {Promise<{ rating: Object, isNew: boolean }>}
   * @throws {Error} If store not found.
   */
  async submitOrUpdateRating(userId, storeId, rating) {
    // Verify the store exists before creating a rating for it
    const store = await storeRepository.findById(storeId);
    if (!store) {
      const err = new Error('Store not found.');
      err.code = 'NOT_FOUND';
      throw err;
    }

    const result = await ratingRepository.upsert(userId, storeId, rating);
    return result;
  }

  /**
   * Get all ratings for a store (used by store owner dashboard).
   *
   * @param {number} storeId
   * @returns {Promise<Rating[]>}
   */
  async getRatingsByStore(storeId) {
    return ratingRepository.findAllByStore(storeId);
  }
}

module.exports = new RatingService();
