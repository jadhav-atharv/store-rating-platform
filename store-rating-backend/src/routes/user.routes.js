const express = require('express');
const userController = require('../controllers/user.controller');
const { authMiddleware, requireRole } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const ROLES = require('../constants/roles.constant');

const userRouter = express.Router();

// All user routes require authentication
userRouter.use(authMiddleware);

/**
 * GET /api/v1/users
 * Admin only. List all users with pagination, sorting, filtering.
 * Query: ?page, ?limit, ?sortBy, ?order, ?name, ?email, ?address, ?role
 */
userRouter.get('/', requireRole(ROLES.ADMIN), userController.getAllUsers);

/**
 * POST /api/v1/users
 * Admin only. Create a user with any role.
 * Body: { payload: "<encrypted { name, email, password, address, role }>" }
 */
userRouter.post('/', requireRole(ROLES.ADMIN), userController.createUser);

/**
 * GET /api/v1/users/:id
 * Admin only. View user detail (includes store avg if store owner).
 */
userRouter.get('/:id', requireRole(ROLES.ADMIN), userController.getUserById);

/**
 * DELETE /api/v1/users/:id
 * Admin can delete anyone. Users can delete themselves.
 */
userRouter.delete('/:id', userController.deleteUser);

module.exports = userRouter;
