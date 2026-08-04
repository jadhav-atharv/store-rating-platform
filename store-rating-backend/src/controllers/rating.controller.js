const ratingService = require('../services/rating.service');
const { responseHandler } = require('../helpers/response.helper');
const MESSAGES = require('../constants/message.constant');
const statusCodes = require('../constants/status-code.constant');
const asyncHandler = require('../utils/asyncHandler');

class RatingController {
  /**
   * POST /api/v1/ratings
   * Normal user only. Body: { storeId, rating }
   * Submits a new rating or updates the existing one (one per user per store).
   */
  submitRating = asyncHandler(async (req, res) => {
    const { storeId, rating } = req.body;
    const userId = req.user.id;

    const { rating: result, isNew } = await ratingService.submitOrUpdateRating(
      userId,
      Number(storeId),
      Number(rating),
    );

    const message = isNew ? MESSAGES.RATING.RATING_SUBMITTED : MESSAGES.RATING.RATING_UPDATED;
    const statusCode = isNew ? statusCodes.CREATED : statusCodes.OK;

    return responseHandler(res, statusCode, message, result);
  });

  /**
   * GET /api/v1/ratings/store/:storeId
   * Store owner only. Returns all raters + their ratings for the owner's store.
   */
  getStoreRatings = asyncHandler(async (req, res) => {
    const ratings = await ratingService.getRatingsByStore(req.params.storeId);
    return responseHandler(res, statusCodes.OK, MESSAGES.RATING.RATINGS_FETCHED, ratings);
  });
}

module.exports = new RatingController();
