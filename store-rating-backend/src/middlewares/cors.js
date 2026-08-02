const express = require('express');
const cors = require('cors');
function setupMiddlewares(app) {
  // CORS middleware (before body parsers)
  app.use(cors());

  // Body parsers with increased limits
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Custom JSON parser to skip parsing for GET requests and multipart/form-data
  app.use(
    express.urlencoded({
      extended: true,
      limit: '50mb',
    }),
  );

  // Custom JSON parser to skip parsing for GET requests and multipart/form-data
  app.use(
    express.json({
      limit: '50mb',
      type: (req) => {
        // Do NOT parse JSON for GET requests
        if (req.method === 'GET') return false;
        if (req.headers['content-type']?.includes('multipart/form-data')) {
          return false;
        }
        return true;
      },
    }),
  );

  //   app.use('/api', routes());
}
module.exports = { setupMiddlewares };
