'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('stores', [
      {
        id: 1,
        name: 'Reliance Fresh Supermarket',
        email: 'reliancefresh@store.com',
        address: '12 MG Road, Andheri West, Mumbai, Maharashtra 400058',
        owner_id: 2,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: 2,
        name: 'Big Bazaar Hypermarket',
        email: 'bigbazaar@store.com',
        address: '45 FC Road, Shivajinagar, Pune, Maharashtra 411005',
        owner_id: 2,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: 3,
        name: 'DMart Ready Store',
        email: 'dmartready@store.com',
        address: '78 Wardha Road, Nagpur, Maharashtra 440015',
        owner_id: 2,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('stores', null, {});
  },
};
