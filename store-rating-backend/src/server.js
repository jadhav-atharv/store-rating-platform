import express from 'express';
import {databaseConnection} from './config/database-connection.js';
import { setupMiddlewares } from './middlewares/cors.js';

const server = express();
const port = process.env.SERVER_PORT || 3000;

setupMiddlewares(server);

// Start the server after establishing database connection
async function startServer() {
  try {
    await databaseConnection.connectToDatabase();
    server.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  } catch (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
}

startServer();

export default server;