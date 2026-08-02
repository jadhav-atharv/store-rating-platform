'use strict';
const { hashPassword } = require('../../helpers/password-encryption.helper');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('users', [
      {
        id: 1,
        name: 'Steve Smith',
        email: 'stevesmith@admin.com',
        password: await hashPassword('Password@123'),
        address: 'Pune, Maharashtra',
        role_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: 2,
        name: 'Rahul Sharma',
        email: 'rahulsharma@owner.com',
        password: await hashPassword('Password@123'),
        address: 'Mumbai, Maharashtra',
        role_id: 2,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: 3,
        name: 'John Doe',
        email: 'johndoe@user.com',
        password: await hashPassword('Password@123'),
        address: 'Nagpur, Maharashtra',
        role_id: 3,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', null, {});
  },
};
