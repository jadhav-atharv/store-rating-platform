const dotenv = require('dotenv');

dotenv.config();
module.exports = {
  development: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    dialect: process.env.DB_DIALECT ,
    dialectModule: require('mysql2'),
    logging: console.log,
    timezone: '+00:00', // UTC or you can set your desired timezone
    dialectOptions: {
      useUTC: true, // Ensures that timestamps are stored in UTC
    },
  },
  production: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '3306'),
    dialect: process.env.DB_DIALECT ,
    dialectModule: require('mysql2'),
    timezone: '+00:00', // UTC or you can set your desired timezone
    dialectOptions: {
      useUTC: true, // Ensures that timestamps are stored in UTC
    },
  },
};
