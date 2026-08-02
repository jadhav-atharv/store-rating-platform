'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('stores', {
      id: {
        type: Sequelize.BIGINT,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },

      name: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },

      email: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true,
      },

      address: {
        type: Sequelize.STRING(400),
        allowNull: false,
      },

      owner_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        unique: true, // One owner can own one store
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },

      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    // Indexes
    await queryInterface.addIndex('stores', ['name'], {
      name: 'idx_stores_name',
    });

    await queryInterface.addIndex('stores', ['email'], {
      unique: true,
      name: 'idx_stores_email',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('stores');
  },
};
