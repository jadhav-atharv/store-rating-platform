'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // MySQL specific logic to remove the unique index safely
    
    // 1. Drop the foreign key that depends on the index
    try {
      await queryInterface.sequelize.query('ALTER TABLE stores DROP FOREIGN KEY stores_ibfk_1;');
    } catch (err) {
      console.log('Foreign key stores_ibfk_1 might not exist or already dropped. Proceeding...');
    }

    // 2. Drop the unique index
    try {
      await queryInterface.sequelize.query('ALTER TABLE stores DROP INDEX owner_id;');
    } catch (err) {
      console.log('Index owner_id might not exist or already dropped. Proceeding...');
    }

    // 3. Re-create the index as non-unique
    await queryInterface.sequelize.query('ALTER TABLE stores ADD INDEX owner_id (owner_id);');

    // 4. Re-add the foreign key constraint with the proper name
    await queryInterface.sequelize.query(`
      ALTER TABLE stores 
      ADD CONSTRAINT fk_stores_owner_id 
      FOREIGN KEY (owner_id) 
      REFERENCES users(id) 
      ON DELETE RESTRICT 
      ON UPDATE CASCADE;
    `);
  },

  async down(queryInterface, Sequelize) {
    // Revert logic (if needed)
    try {
      await queryInterface.sequelize.query('ALTER TABLE stores DROP FOREIGN KEY fk_stores_owner_id;');
      await queryInterface.sequelize.query('ALTER TABLE stores DROP INDEX owner_id;');
      await queryInterface.sequelize.query('ALTER TABLE stores ADD UNIQUE INDEX owner_id (owner_id);');
      await queryInterface.sequelize.query(`
        ALTER TABLE stores 
        ADD CONSTRAINT stores_ibfk_1 
        FOREIGN KEY (owner_id) 
        REFERENCES users(id) 
        ON DELETE RESTRICT 
        ON UPDATE CASCADE;
      `);
    } catch (err) {
      console.error('Revert failed', err);
    }
  }
};
