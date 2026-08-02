const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database-connection.js');

/**
 * User Model
 */
const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },

    name: {
      type: DataTypes.STRING(60),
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

    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    address: {
      type: DataTypes.STRING(400),
      allowNull: false,
    },

    roleId: {
      field: 'role_id',
      type: DataTypes.BIGINT,
      allowNull: false,
    },
  },
  {
    tableName: 'users',
    timestamps: true,

    createdAt: 'created_at',

    updatedAt: 'updated_at',

    defaultScope: {
      attributes: {
        exclude: ['password'],
      },
    },

    scopes: {
      withPassword: {
        attributes: {},
      },
    },
  },
);

module.exports = User;
