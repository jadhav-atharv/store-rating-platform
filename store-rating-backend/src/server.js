const express = require('express');
const { databaseConnection } = require('./config/database-connection.js');
const { setupMiddlewares } = require('./middlewares/cors.js');

const server = express();
const port = process.env.SERVER_PORT || 3000;

setupMiddlewares(server);

// Start the server after establishing database connection
async function startServer() {
  try {
    await databaseConnection();
    server.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  } catch (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
}

startServer();

module.exports = server;
