const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database-connection.js');

/**
 * Rating Model
 */
const Rating = sequelize.define(
  'Rating',
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },

    userId: {
      field: 'user_id',
      type: DataTypes.BIGINT,
      allowNull: false,
    },

    storeId: {
      field: 'store_id',
      type: DataTypes.BIGINT,
      allowNull: false,
    },

    rating: {
      type: DataTypes.SMALLINT,
      allowNull: false,
      validate: {
        min: 1,
        max: 5,
        isInt: true,
      },
    },
  },
  {
    tableName: 'ratings',

    timestamps: true,

    createdAt: 'created_at',

    updatedAt: 'updated_at',
  },
);

module.exports = Rating;
