const { User, Role } = require('../database/models');
const { responseHandler } = require('../helpers/response.helper');
const { decryptData } = require('../helpers/crypto.helper');
const MESSAGES = require('../constants/message.constant');
const statusCodes = require('../constants/status-code.constant');
const asyncHandler = require('../utils/asyncHandler');
const { hashPassword, comparePassword } = require('../helpers/password-encryption.helper');
const fs = require('fs');
const path = require('path');

class ProfileController {
  /**
   * GET /api/v1/profile
   * Returns the logged-in user's profile
   */
  getProfile = asyncHandler(async (req, res) => {
    const user = await User.findByPk(req.user.id, {
      include: [{ model: Role, as: 'role', attributes: ['name'] }]
    });

    if (!user) {
      throw new Error('User not found.');
    }

    return responseHandler(res, statusCodes.OK, MESSAGES.USER.PROFILE_FOUND, user);
  });

  /**
   * PUT /api/v1/profile
   * Updates name and address
   */
  updateProfile = asyncHandler(async (req, res) => {
    const { name, address } = req.body;
    
    const user = await User.findByPk(req.user.id, {
      include: [{ model: Role, as: 'role', attributes: ['name'] }]
    });

    if (!user) {
      throw new Error('User not found.');
    }

    user.name = name;
    user.address = address;
    await user.save();

    return responseHandler(res, statusCodes.OK, 'Profile updated successfully', user);
  });

  /**
   * PUT /api/v1/profile/password
   * Updates user password
   * Expects payload: { currentPassword, newPassword }
   */
  updatePassword = asyncHandler(async (req, res) => {
    const decrypted = decryptData(req.body.payload);
    
    // We need the password hash so we must use the withPassword scope
    const user = await User.scope('withPassword').findByPk(req.user.id);
    if (!user) {
      throw new Error('User not found.');
    }

    const matched = await comparePassword(decrypted.currentPassword, user.password);
    if (!matched) {
      const err = new Error('Current password is incorrect.');
      err.status = statusCodes.UNAUTHORIZED;
      throw err;
    }

    const hashedPassword = await hashPassword(decrypted.newPassword);
    user.password = hashedPassword;
    await user.save();

    return responseHandler(res, statusCodes.OK, MESSAGES.AUTH.PASSWORD_CHANGED);
  });

  /**
   * POST /api/v1/profile/image
   * Uploads and updates the profile image URL
   */
  uploadImage = asyncHandler(async (req, res) => {
    if (!req.file) {
      const err = new Error('Please upload an image file (JPG, PNG, WEBP).');
      err.status = statusCodes.BAD_REQUEST;
      throw err;
    }

    const user = await User.findByPk(req.user.id, {
      include: [{ model: Role, as: 'role', attributes: ['name'] }]
    });

    if (!user) {
      throw new Error('User not found.');
    }

    // Delete old image if it exists
    if (user.profileImageUrl) {
      const oldFilename = user.profileImageUrl.split('/').pop();
      const oldFilePath = path.join(__dirname, '../../public/uploads/profile-images', oldFilename);
      
      if (fs.existsSync(oldFilePath)) {
        try {
          fs.unlinkSync(oldFilePath);
        } catch (error) {
          console.error(`Failed to delete old profile image: ${oldFilePath}`, error);
        }
      }
    }

    const imageUrl = `/uploads/profile-images/${req.file.filename}`;
    user.profileImageUrl = imageUrl;
    await user.save();

    return responseHandler(res, statusCodes.OK, 'Profile image updated successfully', user);
  });
}

module.exports = new ProfileController();
