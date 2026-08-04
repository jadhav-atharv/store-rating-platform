const MESSAGES = {
  COMMON: {
    SUCCESS: 'Operation completed successfully.',
    DATA_FOUND: 'Data found successfully.',
    DATA_NOT_FOUND: 'Data not found.',
    CREATED_SUCCESS: 'Created successfully.',
    UPDATED_SUCCESS: 'Updated successfully.',
    DELETED_SUCCESS: 'Deleted successfully.',
    FETCH_SUCCESS: 'Fetched successfully.',
    INVALID_REQUEST: 'Invalid request.',
    SOMETHING_WENT_WRONG: 'Something went wrong. Please try again.',
    UNAUTHORIZED: 'Unauthorized access.',
    FORBIDDEN: 'You do not have permission to perform this action.',
    VALIDATION_ERROR: 'Validation failed.',
  },

  AUTH: {
    LOGIN_SUCCESS: 'Login successful.',
    LOGIN_FAILED: 'Invalid email or password.',
    LOGOUT_SUCCESS: 'Logout successful.',
    EMAIL_ALREADY_EXISTS: 'Email already exists.',
    REGISTER_SUCCESS: 'User registered successfully.',
    PASSWORD_CHANGED: 'Password changed successfully.',
    INVALID_TOKEN: 'Invalid or expired token.',
    INVALID_PAYLOAD: 'Invalid or missing encrypted payload.',
    CURRENT_PASSWORD_WRONG: 'Current password is incorrect.',
  },

  USER: {
    PROFILE_FOUND: 'User profile found successfully.',
    PROFILE_UPDATED: 'User profile updated successfully.',
    USER_NOT_FOUND: 'User not found.',
    USER_CREATED: 'User created successfully.',
    USERS_FETCHED: 'Users fetched successfully.',
    CANNOT_CREATE_ADMIN: 'Cannot self-register as admin or store owner.',
  },

  STORE: {
    STORE_NOT_FOUND: 'Store not found.',
    STORE_CREATED: 'Store created successfully.',
    STORES_FETCHED: 'Stores fetched successfully.',
    STORE_FOUND: 'Store found successfully.',
    STORE_EMAIL_EXISTS: 'A store with this email already exists.',
    OWNER_NOT_FOUND: 'Store owner user not found.',
    OWNER_NOT_STORE_OWNER_ROLE: 'The specified user is not a store owner.',
  },

  RATING: {
    RATING_SUBMITTED: 'Rating submitted successfully.',
    RATING_UPDATED: 'Rating updated successfully.',
    RATINGS_FETCHED: 'Ratings fetched successfully.',
    INVALID_RATING: 'Rating must be an integer between 1 and 5.',
  },

  ADMIN: {
    DASHBOARD_FETCHED: 'Dashboard data fetched successfully.',
  },
};

module.exports = MESSAGES;
