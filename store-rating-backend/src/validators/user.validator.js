const { body } = require('express-validator');
const ROLES = require('../constants/roles.constant');
const { nameRule, emailRule, addressRule, passwordRule } = require('./auth.validator');

/**
 * Validation for admin creating a user.
 * Role is accepted only from admin — allowed values are ADMIN, STORE_OWNER, USER.
 */
const createUserValidator = [
  nameRule,
  emailRule,
  passwordRule('password'),
  addressRule,
  body('role')
    .trim()
    .toUpperCase()
    .isIn(Object.values(ROLES))
    .withMessage(`Role must be one of: ${Object.values(ROLES).join(', ')}.`),
];

module.exports = {
  createUserValidator,
};
