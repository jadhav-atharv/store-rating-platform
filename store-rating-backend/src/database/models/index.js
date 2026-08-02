const User = require('./users.model');
const Role = require('./roles.model');
const Store = require('./stores.models');
const Rating = require('./rating.model');

/* ---------------- Role ---------------- */

Role.hasMany(User, {
  foreignKey: 'roleId',
  as: 'users',
});

User.belongsTo(Role, {
  foreignKey: 'roleId',
  as: 'role',
});

/* ---------------- Store Owner ---------------- */

User.hasMany(Store, {
  foreignKey: 'ownerId',
  as: 'stores',
});

Store.belongsTo(User, {
  foreignKey: 'ownerId',
  as: 'owner',
});

/* ---------------- Ratings ---------------- */

User.hasMany(Rating, {
  foreignKey: 'userId',
  as: 'ratings',
});

Rating.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

Store.hasMany(Rating, {
  foreignKey: 'storeId',
  as: 'ratings',
});

Rating.belongsTo(Store, {
  foreignKey: 'storeId',
  as: 'store',
});

module.exports = {
  User,
  Role,
  Store,
  Rating,
};
