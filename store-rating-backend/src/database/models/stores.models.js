const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database-connection.js');

/**
 * Store Model
 */
const Store = sequelize.define(
  'Store',
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },

    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        len: [20, 60],
      },
    },

    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },

    address: {
      type: DataTypes.STRING(400),
      allowNull: false,
    },

    ownerId: {
      field: 'owner_id',
      type: DataTypes.BIGINT,
      allowNull: false,
    },
  },
  {
    tableName: 'stores',

    timestamps: true,

    createdAt: 'created_at',

    updatedAt: 'updated_at',
  },
);

module.exports = Store;
