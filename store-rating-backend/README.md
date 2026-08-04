# Store Rating Platform - Backend

This is the backend service for the Store Rating Platform, built with Express.js and Sequelize (MySQL).

## Requirements

- Node.js (v18+)
- MySQL (v8.0+)

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Database Configuration:**
   - Ensure MySQL is running.
   - Create a database (e.g., `store_rating`).
   - Copy `.env.example` to `.env` and configure your credentials:
     ```bash
     cp .env.example .env
     ```
   - Update `DB_NAME`, `DB_USER`, `DB_PASSWORD`, and `CRYPTO_SECRET_KEY` in `.env`.

3. **Run Migrations & Seeders:**
   Initialize the database schema and default roles/users/stores:
   ```bash
   npx sequelize-cli db:migrate
   npx sequelize-cli db:seed:all
   ```

4. **Start the Server:**
   - Development mode (with nodemon):
     ```bash
     npm run dev
     ```
   - Production mode:
     ```bash
     npm start
     ```

## Security & Encryption Strategy

To secure sensitive data in transit, this application implements a custom **Payload Encryption** mechanism using AES-256 (via `crypto-js`) for sensitive endpoints, in addition to standard HTTPS/TLS.

### How it works:
1. **Symmetric Key Exchange**: Both the frontend and backend must share the same `CRYPTO_SECRET_KEY` (configured via environment variables).
2. **Client-side Encryption**: For sensitive requests (e.g., login, registration, password changes), the client encrypts the entire JSON request body and sends it wrapped in a `payload` property:
   ```json
   { "payload": "<base64_encoded_aes256_ciphertext>" }
   ```
3. **Server-side Decryption**: The backend reads `req.body.payload`, decrypts it using the shared secret, parses the JSON, and proceeds with the request.
4. **Selective Application**: This is only applied to endpoints handling credentials (passwords). General endpoints (like fetching stores or ratings) use standard plain JSON to avoid unnecessary performance overhead, as TLS already provides transport-level encryption.

## API Endpoints

All endpoints are prefixed with `/api/v1`.

### Authentication (`/auth`)
- `POST /auth/login` - Authenticate user (Requires Encrypted Payload)
- `POST /auth/register` - Register a normal user (Requires Encrypted Payload)

### Users (`/users`) - Requires Authentication
- `PATCH /users/me/password` - Change password (Requires Encrypted Payload)
- `GET /users` - List all users (Admin only)
- `POST /users` - Create user with any role (Admin only, Requires Encrypted Payload)
- `GET /users/:id` - Get specific user details (Admin only)

### Stores (`/stores`) - Requires Authentication
- `GET /stores` - List paginated stores with ratings (Any Role)
- `POST /stores` - Create a new store (Admin only)
- `GET /stores/owner/my-store` - List stores owned by the current user (Store Owner only)
- `GET /stores/:id` - Get specific store details (Any Role)

### Ratings (`/ratings`) - Requires Authentication
- `POST /ratings` - Submit or update a store rating (Normal User only)
- `GET /ratings/store/:storeId` - View all ratings for a specific store (Store Owner only)

## Default Admin User

If seeders were run successfully, you can log in with:
- **Email:** `stevesmith@admin.com`
- **Password:** `Admin@Password123`
