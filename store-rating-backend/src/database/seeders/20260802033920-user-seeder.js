'use strict';
const { hashPassword } = require('../../helpers/password-encryption.helper');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('users', [
      {
        id: 1,
        // Name can now be normal length (min 2 chars)
        name: 'Steve Smith',
        email: 'stevesmith@admin.com',
        password: await hashPassword('Admin@Password123'),
        address: 'Baner Road, Pune, Maharashtra 411045',
        role_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: 2,
        name: 'Rahul Sharma',
        email: 'rahulsharma@owner.com',
        password: await hashPassword('Owner@Password123'),
        address: 'Andheri West, Mumbai, Maharashtra 400058',
        role_id: 2,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: 3,
        name: 'John Doe',
        email: 'johndoe@user.com',
        password: await hashPassword('User@Password123'),
        address: 'Wardha Road, Nagpur, Maharashtra 440015',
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
