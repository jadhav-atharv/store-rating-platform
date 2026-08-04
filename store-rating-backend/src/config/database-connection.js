const dotenv = require('dotenv');
const { Sequelize } = require('sequelize');
const { checkEnvVariable } = require('../helpers/check-enviroment-varible.helper');
dotenv.config();

/**
 * Singleton Sequelize instance for MySQL connection.
 * Exported for use in models and for connection testing.
 */
const sequelize = new Sequelize(
  checkEnvVariable('DB_NAME'),
  checkEnvVariable('DB_USER'),
  checkEnvVariable('DB_PASSWORD'),
  {
    host: checkEnvVariable('DB_HOST'),
    dialect: checkEnvVariable('DB_DIALECT'),
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
  },
);

/**
 * Establish and authenticate the DB connection.
 * Throws on failure so startServer() can exit the process gracefully.
 *
 * @throws {Error} If the database cannot be reached.
 */
async function databaseConnection() {
  // FIX: rethrow the error so the server doesn't start with a broken DB connection
  await sequelize.authenticate();
  console.log('MySQL connection established successfully.');
}

module.exports = {
  sequelize,
  databaseConnection,
};
