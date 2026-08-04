/**
 * Role name constants — must match the `name` column values in the `roles` table.
 * Centralised here so any rename only needs one change.
 */
const ROLES = Object.freeze({
  ADMIN: 'ADMIN',
  STORE_OWNER: 'STORE_OWNER',
  USER: 'USER',
});

module.exports = ROLES;
