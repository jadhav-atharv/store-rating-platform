# 🏪 Store Rating Platform

A full-stack web application that allows users to discover and rate stores, store owners to manage their storefronts, and administrators to oversee the entire platform. Built with a production-grade architecture following SOLID principles, layered separation of concerns, and secure encrypted communication.

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Environment Variables](#-environment-variables)
- [API Reference](#-api-reference)
- [Roles & Permissions](#-roles--permissions)
- [Security](#-security)
- [Database Schema](#-database-schema)
- [Default Credentials](#-default-credentials)

---

## ✨ Features

### 🔐 Authentication & Authorization
- JWT-based authentication with role-based access control (RBAC)
- Three roles: **Admin**, **Store Owner**, **User**
- Secure AES-256 encrypted payloads for all sensitive operations (login, register, password change)
- Rate limiting on sensitive endpoints to prevent brute-force attacks

### 👤 User Features
- Register and log in securely
- Browse all stores with pagination, sorting, and filtering
- Submit or update a star rating (1–5) for any store
- View personal profile and update name/address
- Upload a profile picture (JPG, PNG, WEBP — max 2MB)
- Change password (requires current password verification)

### 🏪 Store Owner Features
- Create and manage multiple stores
- Edit store name, email, and address
- View per-store rating breakdowns and rater lists
- Full profile management (same as User)

### 🛠️ Admin Features
- Platform dashboard with total users, stores, and ratings count
- Create users with any role (Admin, Store Owner, User)
- Browse, filter, and manage all users
- Browse, filter, and manage all stores
- View any user's details including owned store ratings

---

## 🛠 Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| **Node.js + Express 5** | HTTP server and routing |
| **Sequelize ORM** | Database abstraction and migrations |
| **MySQL** | Relational database |
| **bcrypt** | Secure password hashing |
| **jsonwebtoken** | JWT generation and verification |
| **crypto-js** | AES-256 payload encryption |
| **multer** | Multipart file uploads (profile images) |
| **helmet** | HTTP security headers |
| **cors** | Cross-Origin Resource Sharing |
| **express-validator** | Input validation and sanitization |
| **express-rate-limit** | API rate limiting |

### Frontend
| Technology | Purpose |
|---|---|
| **React 19** | UI library |
| **Vite 8** | Build tool and dev server |
| **React Router DOM 7** | Client-side routing |
| **Axios** | HTTP client with interceptors |
| **crypto-js** | AES-256 payload encryption (client-side) |

---

## 📁 Project Structure

```
store-rating-platform/
├── store-rating-backend/
│   ├── src/
│   │   ├── config/              # Database connection config
│   │   ├── constants/           # Role names, status codes, messages
│   │   ├── controllers/         # Route handlers (thin layer)
│   │   ├── database/
│   │   │   ├── migrations/      # Sequelize migration files
│   │   │   ├── models/          # Sequelize model definitions
│   │   │   └── seeders/         # Seed data (roles, admin, stores)
│   │   ├── helpers/             # Crypto, password, response helpers
│   │   ├── middlewares/         # Auth, validation, error, upload
│   │   ├── public/
│   │   │   └── uploads/         # Profile image storage
│   │   ├── repositories/        # Database query layer
│   │   ├── routes/              # Express routers
│   │   ├── services/            # Business logic layer
│   │   ├── utils/               # JWT, pagination, asyncHandler
│   │   ├── validators/          # express-validator rule sets
│   │   └── server.js            # App entry point
│   ├── schema.sql               # Reference SQL schema
│   └── .env                     # Environment variables
│
└── store-rating-frontend/
    ├── src/
    │   ├── components/
    │   │   ├── common/          # Navbar, DataTable, Modal, Toast, etc.
    │   │   └── layout/          # DashboardLayout wrapper
    │   ├── context/             # AuthContext (global auth state)
    │   ├── hooks/               # useAuth custom hook
    │   ├── pages/
    │   │   ├── admin/           # AdminDashboard, UsersManagement, StoresManagement
    │   │   ├── auth/            # Login, Register
    │   │   ├── owner/           # OwnerDashboard (multi-store)
    │   │   ├── user/            # UserDashboard, Profile
    │   ├── services/            # Axios API client
    │   └── utils/               # Encryption, validators, constants
    ├── vite.config.js
    └── .env                     # Frontend environment variables
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+
- **MySQL** 8.0+
- **npm** or **yarn**

---

### Backend Setup

```bash
# 1. Navigate to the backend directory
cd store-rating-backend

# 2. Install dependencies
npm install

# 3. Create the .env file (see Environment Variables section)
cp .env.example .env
# Then fill in your values

# 4. Create the MySQL database
mysql -u root -p -e "CREATE DATABASE store_rating;"

# 5. Run all migrations (creates tables)
npx sequelize-cli db:migrate

# 6. Run seeders (creates roles + default admin + sample stores)
npx sequelize-cli db:seed:all

# 7. Start the dev server
npm run dev
# Server runs at http://localhost:3000
```

---

### Frontend Setup

```bash
# 1. Navigate to the frontend directory
cd store-rating-frontend

# 2. Install dependencies
npm install

# 3. Create the .env file
cp .env.example .env
# Then fill in your values

# 4. Start the dev server
npm run dev
# App runs at http://localhost:5173
```

---

## 🔑 Environment Variables

### Backend — `store-rating-backend/.env`

```env
# Database
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=store_rating
DB_HOST=localhost
DB_PORT=3306
DB_DIALECT=mysql

# Server
SERVER_PORT=3000
NODE_ENV=development

# Security
BCRYPT_SALT_ROUNDS=10
JWT_SECRET=your_very_strong_jwt_secret
JWT_EXPIRES=1d
CRYPTO_SECRET_KEY=your_aes_256_secret_key

# CORS
CORS_ORIGIN=http://localhost:5173
```

### Frontend — `store-rating-frontend/.env`

```env
VITE_API_BASE_URL=/api/v1
VITE_CRYPTO_SECRET_KEY=your_aes_256_secret_key
```

> ⚠️ **Important:** `VITE_CRYPTO_SECRET_KEY` must exactly match `CRYPTO_SECRET_KEY` in the backend `.env` file, as both sides use it for AES-256 symmetric encryption/decryption.

> ⚠️ **Important:** `VITE_API_BASE_URL` must be a **path-only** value (`/api/v1`), not a full URL. Vite proxies all `/api` and `/uploads` requests to `http://localhost:3000`.

---

## 📡 API Reference

All routes are prefixed with `/api/v1`. Sensitive request bodies use `{ payload: "<AES-encrypted JSON>" }`.

### Auth

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/auth/register` | Public | Register a new user |
| `POST` | `/auth/login` | Public | Login and receive JWT |

### Users

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/users` | Admin | List all users (paginated, filterable) |
| `GET` | `/users/:id` | Admin | Get a single user |
| `POST` | `/users` | Admin | Create a user with any role |
| `PATCH` | `/users/me/password` | Any Auth | Change own password |

### Stores

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/stores` | Any Auth | List all stores (paginated, with avg rating) |
| `GET` | `/stores/:id` | Any Auth | Get a single store |
| `GET` | `/stores/owner/my-store` | Store Owner | Get all stores owned by the current user |
| `POST` | `/stores` | Admin, Store Owner | Create a new store |
| `PUT` | `/stores/:id` | Admin, Store Owner | Update a store (Owner must own it) |

### Ratings

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/ratings` | User | Submit or update a rating |
| `GET` | `/ratings/store/:storeId` | Any Auth | Get all ratings for a store |

### Profile

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/profile` | Any Auth | Get own profile |
| `PUT` | `/profile` | Any Auth | Update name and address |
| `PUT` | `/profile/password` | Any Auth | Change password (encrypted) |
| `POST` | `/profile/image` | Any Auth | Upload profile picture |

### Admin

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/admin/dashboard` | Admin | Platform stats (users, stores, ratings count) |

---

## 👥 Roles & Permissions

| Feature | Admin | Store Owner | User |
|---------|:-----:|:-----------:|:----:|
| View all stores | ✅ | ✅ | ✅ |
| Submit rating | ❌ | ❌ | ✅ |
| Create own store | ❌ | ✅ | ❌ |
| Edit own store | ❌ | ✅ | ❌ |
| Create any store | ✅ | ❌ | ❌ |
| Manage all users | ✅ | ❌ | ❌ |
| Platform dashboard | ✅ | ❌ | ❌ |
| Manage own profile | ✅ | ✅ | ✅ |

---

## 🔒 Security

- **AES-256 Encryption:** All sensitive payloads (credentials, passwords) are encrypted client-side before being sent over the wire.
- **Helmet.js:** Sets secure HTTP response headers (HSTS, XSS protection, etc.).
- **Bcrypt:** Passwords are hashed with bcrypt (configurable salt rounds) before storage — plaintext passwords are never persisted.
- **JWT:** Stateless authentication tokens are signed with a secret key and expire in 1 day.
- **Rate Limiting:** Login and registration endpoints are rate-limited to prevent brute-force and credential stuffing attacks.
- **CORS:** Only the configured `CORS_ORIGIN` is allowed to make cross-origin requests.
- **Role Guards:** Every protected route uses `requireRole()` middleware to enforce RBAC at the route level.
- **Ownership Enforcement:** Store Owners can only update stores they own (enforced server-side by comparing `ownerId` against `req.user.id`).
- **File Validation:** Profile image uploads are restricted to JPG, PNG, and WEBP formats with a 2MB maximum size.

---

## 🗄 Database Schema

```
roles           users               stores              ratings
────────────    ─────────────────   ─────────────────   ─────────────────
id (PK)         id (PK)             id (PK)             id (PK)
name (UNIQUE)   name                name                user_id (FK→users)
created_at      email (UNIQUE)      email (UNIQUE)      store_id (FK→stores)
updated_at      password            address             rating (1–5)
                address             owner_id (FK→users) created_at
                role_id (FK→roles)  created_at          updated_at
                profile_image_url   updated_at
                created_at
                updated_at
```

**Key Constraints:**
- `ratings.user_id + ratings.store_id` → UNIQUE (one rating per user per store)
- `stores.owner_id` → non-unique (one owner can have **many** stores)
- `users.email` → UNIQUE
- `stores.email` → UNIQUE

---

## 🔑 Default Credentials

After running seeders, the following accounts are available:

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@store.com` | `Admin@123` |
| Store Owner | *(seeded owner)* | *(see seeder file)* |

> ⚠️ Change all default passwords immediately in any non-development environment.

---

## 📜 Scripts

### Backend

```bash
npm run dev      # Start with nodemon (hot reload)
npm start        # Start production server

npx sequelize-cli db:migrate          # Run pending migrations
npx sequelize-cli db:migrate:undo     # Rollback last migration
npx sequelize-cli db:seed:all         # Run all seeders
npx sequelize-cli db:seed:undo:all    # Undo all seeders
```

### Frontend

```bash
npm run dev      # Start Vite dev server (http://localhost:5173)
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```