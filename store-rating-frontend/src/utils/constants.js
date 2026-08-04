export const ROLES = Object.freeze({
  ADMIN: 'ADMIN',
  STORE_OWNER: 'STORE_OWNER',
  USER: 'USER',
});

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';
