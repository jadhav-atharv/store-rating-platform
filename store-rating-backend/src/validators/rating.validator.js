const { body } = require('express-validator');

/**
 * Validation for submitting or updating a rating.
 */
const submitRatingValidator = [
  body('storeId')
    .notEmpty()
    .withMessage('Store ID is required.')
    .isInt({ min: 1 })
    .withMessage('Store ID must be a positive integer.'),
  body('rating')
    .notEmpty()
    .withMessage('Rating is required.')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5.'),
];

module.exports = {
  submitRatingValidator,
};
