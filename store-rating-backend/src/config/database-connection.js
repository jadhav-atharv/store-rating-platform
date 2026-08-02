const dotenv = require('dotenv');
const { Sequelize } = require('sequelize');
const { checkEnvVariable } = require('../helpers/check-enviroment-varible.helper');
dotenv.config();

/**
 * Sequelize instance for MySQL connection.
 */
const sequelize = new Sequelize(
  checkEnvVariable('DB_NAME'),
  checkEnvVariable('DB_USER'),
  checkEnvVariable('DB_PASSWORD'),
  {
    host: checkEnvVariable('DB_HOST'),
    dialect: checkEnvVariable('DB_DIALECT'),
    logging: false,
  },
);

async function databaseConnection() {
  try {
    // Attempt to authenticate the connection to the database
    await sequelize.authenticate();
    console.log('MySQL Connection has been established successfully.');
  } catch (error) {
    // Catch any errors and log them
    console.error('Unable to connect to the database:', error);
  }
}

module.exports = {
  sequelize,
  databaseConnection,
};
