require('dotenv').config();
const express = require('express');
const { databaseConnection } = require('./config/database-connection.js');
const { setupMiddlewares } = require('./middlewares/cors.js');
const errorHandler = require('./middlewares/errorHandler.middleware.js');

// Ensure all models are loaded and associations are registered
require('./database/models/index.js');

const server = express();
const port = process.env.SERVER_PORT || 3000;
const path = require('path');

setupMiddlewares(server);

// Serve static files from the uploads directory
server.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

/**
 * Start the HTTP server.
 * DB connection is established first — process exits on failure.
 */
async function startServer() {
  try {
    await databaseConnection();

    // Centralized error handler must be registered AFTER all routes
    server.use(errorHandler);

    server.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();

module.exports = server;
