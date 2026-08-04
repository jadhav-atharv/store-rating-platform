const userService = require('../services/user.service');
const { responseHandler } = require('../helpers/response.helper');
const { decryptData } = require('../helpers/crypto.helper');
const MESSAGES = require('../constants/message.constant');
const statusCodes = require('../constants/status-code.constant');
const asyncHandler = require('../utils/asyncHandler');
const { buildPaginationQuery, buildMeta } = require('../utils/pagination');

class UserController {
  /**
   * POST /api/v1/auth/register
   * Public. Body: { payload: "<encrypted { name, email, password, address }>" }
   */
  signup = asyncHandler(async (req, res) => {
    // Decrypt sensitive registration payload from the 'payload' field
    const decrypted = decryptData(req.body.payload);
    const result = await userService.signup(decrypted);
    return responseHandler(res, statusCodes.CREATED, MESSAGES.AUTH.REGISTER_SUCCESS, result);
  });

  /**
   * POST /api/v1/auth/login
   * Public. Body: { payload: "<encrypted { email, password }>" }
   */
  login = asyncHandler(async (req, res) => {
    const decrypted = decryptData(req.body.payload);
    const result = await userService.login(decrypted);
    return responseHandler(res, statusCodes.OK, MESSAGES.AUTH.LOGIN_SUCCESS, result);
  });

  /**
   * GET /api/v1/users
   * Admin only. Supports ?page, ?limit, ?sortBy, ?order, ?name, ?email, ?address, ?role
   */
  getAllUsers = asyncHandler(async (req, res) => {
    const { page, limit, sortBy, order, name, email, address, role } = req.query;

    // Build role filter separately (joins Role table)
    const roleFilter = role ? { name: role.toUpperCase() } : null;

    const queryOptions = buildPaginationQuery({
      resource: 'users',
      page,
      limit,
      sortBy,
      order,
      filters: { name, email, address },
    });

    const { rows, count } = await userService.getAllUsers(queryOptions, roleFilter);

    return responseHandler(
      res,
      statusCodes.OK,
      MESSAGES.USER.USERS_FETCHED,
      rows,
      null,
      buildMeta({ page: queryOptions.page, limit: queryOptions.limit, total: count }),
    );
  });

  /**
   * GET /api/v1/users/:id
   * Admin only. Returns user detail + store avg rating if store owner.
   */
  getUserById = asyncHandler(async (req, res) => {
    const user = await userService.getUserById(req.params.id);
    return responseHandler(res, statusCodes.OK, MESSAGES.USER.PROFILE_FOUND, user);
  });

  /**
   * POST /api/v1/users
   * Admin only. Body: { payload: "<encrypted { name, email, password, address, role }>" }
   */
  createUser = asyncHandler(async (req, res) => {
    const decrypted = decryptData(req.body.payload);
    const user = await userService.createUserByAdmin(decrypted);
    return responseHandler(res, statusCodes.CREATED, MESSAGES.USER.USER_CREATED, user);
  });

  /**
   * PATCH /api/v1/users/me/password
   * Authenticated (any role). Body: { payload: "<encrypted { currentPassword, newPassword }>" }
   */
  changePassword = asyncHandler(async (req, res) => {
    const decrypted = decryptData(req.body.payload);
    await userService.changePassword(req.user.id, decrypted.currentPassword, decrypted.newPassword);
    return responseHandler(res, statusCodes.OK, MESSAGES.AUTH.PASSWORD_CHANGED);
  });

  /**
   * GET /api/v1/admin/dashboard
   * Admin only. Returns total users, stores, ratings.
   */
  getDashboard = asyncHandler(async (req, res) => {
    const stats = await userService.getDashboardStats();
    return responseHandler(res, statusCodes.OK, MESSAGES.ADMIN.DASHBOARD_FETCHED, stats);
  });

  /**
   * DELETE /api/v1/users/:id
   * Admin can delete anyone. Users can delete themselves.
   */
  deleteUser = asyncHandler(async (req, res) => {
    const userRole = req.user.role?.name;
    const targetUserId = parseInt(req.params.id, 10);
    const requesterId = parseInt(req.user.id, 10);

    // Check permissions
    if (userRole !== 'ADMIN' && requesterId !== targetUserId) {
      const err = new Error('You do not have permission to delete this user.');
      err.status = statusCodes.FORBIDDEN;
      throw err;
    }

    await userService.deleteUser(targetUserId);
    return responseHandler(res, statusCodes.OK, 'User deleted successfully');
  });
}

module.exports = new UserController();
