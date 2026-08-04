const { validationResult } = require('express-validator');
const { responseHandler } = require('../helpers/response.helper');
const statusCodes = require('../constants/status-code.constant');
const MESSAGES = require('../constants/message.constant');

/**
 * Middleware to run after express-validator chains.
 * If any validation errors exist, responds with 400 and the error array.
 *
 * Usage (in route definition):
 *   router.post('/path', [...validatorChain], validate, controller.method);
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return responseHandler(
      res,
      statusCodes.BAD_REQUEST,
      MESSAGES.COMMON.VALIDATION_ERROR,
      null,
      errors.array().map((e) => ({ field: e.path, message: e.msg })),
    );
  }

  return next();
};

module.exports = validate;
