const { Op } = require('sequelize');

/**
 * Allowed sort columns per resource type.
 * Whitelist prevents SQL injection via ORDER BY column injection.
 */
const ALLOWED_SORT_COLUMNS = {
  users: ['name', 'email', 'address', 'created_at'],
  stores: ['name', 'email', 'address', 'average_rating', 'created_at'],
  ratings: ['rating', 'created_at'],
};

/**
 * Build a generic Sequelize query options object supporting:
 *   - Pagination   : page, limit
 *   - Sorting      : sortBy, order (asc|desc)
 *   - Filtering    : filters object { name, email, address, role }
 *
 * @param {Object} options
 * @param {string}  [options.resource='users']      - Resource key for column whitelist.
 * @param {number}  [options.page=1]                - 1-indexed page number.
 * @param {number}  [options.limit=10]              - Items per page (max 100).
 * @param {string}  [options.sortBy='created_at']   - Column to sort by.
 * @param {string}  [options.order='desc']          - 'asc' or 'desc'.
 * @param {Object}  [options.filters={}]            - Key/value pairs for LIKE filtering.
 * @returns {{ where: Object, order: Array, limit: number, offset: number, page: number }}
 */
const buildPaginationQuery = ({
  resource = 'users',
  page = 1,
  limit = 10,
  sortBy = 'created_at',
  order = 'desc',
  filters = {},
} = {}) => {
  // Clamp limit to 1–100
  const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
  const safePage = Math.max(parseInt(page, 10) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  // Whitelist the sort column
  const allowedColumns = ALLOWED_SORT_COLUMNS[resource] || ['created_at'];
  const safeSort = allowedColumns.includes(sortBy) ? sortBy : 'created_at';
  const safeOrder = order?.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  // Build WHERE clause using LIKE for string fields
  const where = {};
  const likeFields = ['name', 'email', 'address'];

  for (const [key, value] of Object.entries(filters)) {
    if (!value || String(value).trim() === '') continue;

    if (likeFields.includes(key)) {
      where[key] = { [Op.like]: `%${String(value).trim()}%` };
    } else {
      // Exact match for non-string fields (e.g. role_id)
      where[key] = value;
    }
  }

  return {
    where,
    order: [[safeSort, safeOrder]],
    limit: safeLimit,
    offset,
    page: safePage,
  };
};

/**
 * Build a meta object for paginated responses.
 *
 * @param {{ page: number, limit: number, total: number }} options
 * @returns {{ total: number, page: number, limit: number, totalPages: number }}
 */
const buildMeta = ({ page, limit, total }) => ({
  total,
  page,
  limit,
  totalPages: Math.ceil(total / limit),
});

module.exports = {
  buildPaginationQuery,
  buildMeta,
};
