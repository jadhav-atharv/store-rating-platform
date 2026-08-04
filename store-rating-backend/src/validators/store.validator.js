const { body } = require('express-validator');
const { emailRule, addressRule } = require('./auth.validator');

/**
 * Validation for creating a store (admin only).
 * Store name reuses the 20–60 char rule.
 */
const storeNameRule = body('name')
  .trim()
  .isLength({ min: 20, max: 60 })
  .withMessage('Store name must be between 20 and 60 characters.');

const createStoreValidator = [
  storeNameRule,
  emailRule,
  addressRule,
  body('ownerId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Owner ID must be a positive integer.'),
];

module.exports = {
  createStoreValidator,
};
