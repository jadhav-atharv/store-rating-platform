const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database-connection.js');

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
  },
);

module.exports = Role;
