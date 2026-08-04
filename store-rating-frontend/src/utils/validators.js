// 8–16 chars, ≥1 uppercase, ≥1 special character
export const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,16}$/;

// Standard email validation regex
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateName = (name) => {
  if (!name || name.trim().length < 2 || name.trim().length > 60) {
    return 'Name must be between 2 and 60 characters.';
  }
  return '';
};

export const validateStoreName = (name) => {
  if (!name || name.trim().length < 20 || name.trim().length > 60) {
    return 'Store name must be between 20 and 60 characters.';
  }
  return '';
};
export const validateEmail = (email) => {
  if (!email || !EMAIL_REGEX.test(email)) {
    return 'A valid email address is required.';
  }
  return '';
};

export const validateAddress = (address) => {
  if (!address || address.trim().length === 0) {
    return 'Address is required.';
  }
  if (address.trim().length > 400) {
    return 'Address must not exceed 400 characters.';
  }
  return '';
};

export const validatePassword = (password) => {
  if (!password || !PASSWORD_REGEX.test(password)) {
    return 'Password must be 8–16 characters, including at least one uppercase letter and one special character.';
  }
  return '';
};
