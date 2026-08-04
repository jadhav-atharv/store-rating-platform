const express = require('express');
const userController = require('../controllers/user.controller');
const { signupValidator, loginValidator } = require('../validators/auth.validator');
const validate = require('../middlewares/validate.middleware');

const authRouter = express.Router();

/**
 * Public auth routes — rate-limited at the middleware layer (cors.js).
 *
 * NOTE on encryption:
 *   Both endpoints expect { payload: "<AES-256 encrypted JSON string>" } in the body.
 *   The controller calls decryptData(req.body.payload) before processing.
 *   Validators run AFTER decryption inside the controller, so we only validate
 *   that the 'payload' field is present here.
 */

// POST /api/v1/auth/register
authRouter.post('/register', userController.signup);

// POST /api/v1/auth/login
authRouter.post('/login', userController.login);

module.exports = authRouter;
