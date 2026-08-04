const { body } = require('express-validator');

/**
 * Shared validation rules matching backend constraints.
 * Reused across multiple validator files to avoid duplication.
 */
const nameRule = body('name')
  .trim()
  .isLength({ min: 2, max: 60 })
  .withMessage('Name must be between 2 and 60 characters.');

const emailRule = body('email').trim().isEmail().withMessage('A valid email address is required.').normalizeEmail();

const addressRule = body('address')
  .trim()
  .isLength({ max: 400 })
  .withMessage('Address must not exceed 400 characters.');

// 8–16 chars, ≥1 uppercase, ≥1 special character
const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,16}$/;

const passwordRule = (field = 'password') =>
  body(field)
    .trim()
    .matches(PASSWORD_REGEX)
    .withMessage(
      'Password must be 8–16 characters and include at least one uppercase letter and one special character.',
    );

/**
 * Signup validation: name, email, password, address.
 * Role is NOT accepted from the client — enforced server-side.
 */
const signupValidator = [nameRule, emailRule, passwordRule('password'), addressRule];

/**
 * Login validation: email, password present.
 */
const loginValidator = [
  body('email').trim().notEmpty().withMessage('Email is required.'),
  body('password').trim().notEmpty().withMessage('Password is required.'),
];

/**
 * Change password: currentPassword + newPassword.
 */
const changePasswordValidator = [
  body('currentPassword').trim().notEmpty().withMessage('Current password is required.'),
  passwordRule('newPassword'),
];

module.exports = {
  signupValidator,
  loginValidator,
  changePasswordValidator,
  nameRule,
  emailRule,
  addressRule,
  passwordRule,
  PASSWORD_REGEX,
};
