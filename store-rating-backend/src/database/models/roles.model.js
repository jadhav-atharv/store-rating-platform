const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database-connection.js');

/**
 * Role Model
 * FIX: Added createdAt/updatedAt column name overrides to be consistent
 * with the users, stores, and ratings models (all use snake_case column names).
 */
const Role = sequelize.define(
  'Role',
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },

    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
  },
  {
    tableName: 'roles',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
);

module.exports = Role;
