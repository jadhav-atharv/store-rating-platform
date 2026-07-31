import { Sequelize } from "sequelize";
import dotenv from 'dotenv';
dotenv.config();

/**
 * Sequelize instance for MySQL connection.
 */
const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        dialect: process.env.DB_DIALECT,
        logging: false
    }
);


async function connectToDatabase() {
  try {
    // Attempt to authenticate the connection to the database
    await sequelize.authenticate();
    console.log('MySQL Connection has been established successfully.');
  } catch (error) {
    // Catch any errors and log them
    console.error('Unable to connect to the database:', error);
  }
}

export const databaseConnection = { connectToDatabase };
export default sequelize;