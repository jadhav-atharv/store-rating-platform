// FIX: was importing from '../models' which doesn't exist — corrected to '../database/models'
const { User, Role } = require('../database/models');
const { verifyToken } = require('../utils/jwt');
const { responseHandler } = require('../helpers/response.helper');
const statusCodes = require('../constants/status-code.constant');
const MESSAGE = require('../constants/message.constant');

/**
 * Authentication Middleware
 *
 * Verifies the Bearer JWT and attaches the full user record (+ role association)
 * to req.user. Role is also available at req.user.role.name without a DB hit.
 *
 * Expected Header:
 *   Authorization: Bearer <token>
 */
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return responseHandler(res, statusCodes.UNAUTHORIZED, MESSAGE.AUTH.INVALID_TOKEN, null, null);
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    // Fetch user with role so req.user.role.name is available downstream
    const user = await User.findByPk(decoded.id, {
      include: [{ model: Role, as: 'role', attributes: ['name'] }],
    });

    if (!user) {
      return responseHandler(
        res,
        statusCodes.UNAUTHORIZED,
        MESSAGE.USER.USER_NOT_FOUND,
        null,
        null,
      );
    }

    req.user = user;
    return next();
  } catch (error) {
    return responseHandler(res, statusCodes.UNAUTHORIZED, MESSAGE.AUTH.INVALID_TOKEN, null, null);
  }
};

/**
 * Role-guard middleware factory.
 * Creates a middleware that only allows users whose role.name is in the allowed list.
 *
 * Usage:
 *   router.get('/admin/users', authMiddleware, requireRole('ADMIN'), controller.list);
 *
 * @param {...string} roles - Allowed role names (e.g. 'ADMIN', 'STORE_OWNER').
 * @returns {import("express").RequestHandler}
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    const userRole = req.user?.role?.name;

    if (!userRole || !roles.includes(userRole)) {
      return responseHandler(
        res,
        statusCodes.FORBIDDEN,
        MESSAGE.COMMON.FORBIDDEN,
        null,
        null,
      );
    }

    return next();
  };
};

module.exports = {
  authMiddleware,
  requireRole,
};
