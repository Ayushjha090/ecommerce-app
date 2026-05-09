# Ecommerce App API

REST API backend for an ecommerce application. The project is built with Express, Prisma, MariaDB, JWT session authentication, Joi validation, and a layered route/controller/service architecture.

## Features

- Customer signup, login, authenticated profile, and logout
- Admin login, admin profile, logout, and protected admin creation
- Role-based authorization for admin-only product and category management
- Category CRUD with optional parent categories
- Product listing, filtering, pagination, details, creation, update, and soft delete
- Product image support with primary image selection
- Inventory tracking and stock movement records
- Authenticated customer cart management
- JWT sessions backed by the database for token invalidation on logout
- Centralized request logging, validation, not-found handling, and error handling

## Tech Stack

- Node.js
- Express 5
- Prisma 7
- MariaDB / MySQL
- Joi
- JSON Web Tokens
- Argon2
- Helmet, CORS, Morgan

## Project Structure

```text
.
├── app.js                  # Express app setup, middleware, and route mounting
├── server.js               # Server startup
├── config/                 # Environment-driven application config
├── controllers/            # Request/response handlers
├── middleware/             # Auth, validation, logging, and error middleware
├── prisma/
│   ├── schema/             # Prisma schema split by domain
│   └── migrations/         # Database migrations
├── routes/                 # API route definitions
├── services/               # Business logic and database access
├── utils/                  # Helpers, password hashing, JWT utilities, errors
└── certs/                  # JWT private/public key files
```

## Prerequisites

- Node.js installed
- MariaDB or MySQL running locally or remotely
- A database created for this project
- RSA private/public key pair available in `certs/private.pem` and `certs/public.pem`

## Environment Variables

Create a `.env` file in the project root.

In production, the app requires the database variables, password hash length/salt settings, and `JWT_ALGORITHM`.

## Installation

```bash
npm install
```

Generate the Prisma client:

```bash
npx prisma generate
```

Run database migrations:

```bash
npx prisma migrate dev
```

Start the development server:

```bash
npm run start:dev
```

The API runs on `http://localhost:8000` by default.

## Available Scripts

```bash
npm run start:dev
```

Starts the API with `nodemon`.

```bash
npm test
```

Currently a placeholder script.

## Authentication

Authenticated routes require a bearer token:

```http
Authorization: Bearer <token>
```

Login responses return a JWT and an expiry date. The token contains a JWT ID, and the matching session is stored in the database. Logout soft-deletes the session, which invalidates the token for future requests.

User roles:

- `CUSTOMER`
- `ADMIN`
- `SUPER_ADMIN`

Admin-only routes require `ADMIN` or `SUPER_ADMIN`.

## API Endpoints

### Health

| Method | Endpoint | Description               |
| ------ | -------- | ------------------------- |
| GET    | `/`      | Basic API health response |

### Users

| Method | Endpoint        | Auth   | Description                    |
| ------ | --------------- | ------ | ------------------------------ |
| POST   | `/users/signup` | Public | Create a customer account      |
| POST   | `/users/login`  | Public | Login as a customer            |
| GET    | `/users/me`     | User   | Get authenticated user profile |
| POST   | `/users/logout` | User   | Logout current session         |

Signup body:

```json
{
  "name": "Customer Name",
  "email": "customer@example.com",
  "password": "password123"
}
```

Login body:

```json
{
  "email": "customer@example.com",
  "password": "password123"
}
```

### Admins

| Method | Endpoint         | Auth   | Description                     |
| ------ | ---------------- | ------ | ------------------------------- |
| POST   | `/admins`        | Admin  | Create an admin account         |
| POST   | `/admins/login`  | Public | Login as an admin               |
| GET    | `/admins/me`     | Admin  | Get authenticated admin profile |
| POST   | `/admins/logout` | Admin  | Logout current admin session    |

Admin creation uses the same body as user signup.

### Categories

| Method | Endpoint          | Auth   | Description          |
| ------ | ----------------- | ------ | -------------------- |
| GET    | `/categories`     | Public | List categories      |
| GET    | `/categories/:id` | Public | Get category details |
| POST   | `/categories`     | Admin  | Create category      |
| PUT    | `/categories/:id` | Admin  | Update category      |
| DELETE | `/categories/:id` | Admin  | Soft delete category |

Category body:

```json
{
  "name": "Electronics",
  "parentId": null
}
```

### Products

| Method | Endpoint        | Auth   | Description                               |
| ------ | --------------- | ------ | ----------------------------------------- |
| GET    | `/products`     | Public | List products with filters and pagination |
| GET    | `/products/:id` | Public | Get product details                       |
| POST   | `/products`     | Admin  | Create product with inventory             |
| PATCH  | `/products/:id` | Admin  | Update product, images, or inventory      |
| DELETE | `/products/:id` | Admin  | Soft delete product and zero inventory    |

Product query parameters:

| Parameter    | Description                            |
| ------------ | -------------------------------------- |
| `categoryId` | Filter by category ID                  |
| `isActive`   | Filter by active status                |
| `minPrice`   | Minimum price                          |
| `maxPrice`   | Maximum price                          |
| `page`       | Page number, defaults to `1`           |
| `limit`      | Page size, defaults to `10`, max `100` |

Create product body:

```json
{
  "name": "Wireless Mouse",
  "description": "Ergonomic wireless mouse",
  "price": 799.99,
  "isActive": true,
  "categoryId": 1,
  "productImage": ["https://example.com/mouse.jpg"],
  "quantity": 50,
  "lowStockAlert": 10
}
```

Update product body supports any subset of the product fields above.

### Cart

All cart routes require authentication.

| Method | Endpoint              | Description             |
| ------ | --------------------- | ----------------------- |
| GET    | `/cart`               | Get current user's cart |
| POST   | `/cart/items`         | Add item to cart        |
| PUT    | `/cart/items/:itemId` | Update item quantity    |
| DELETE | `/cart/items/:itemId` | Remove item from cart   |
| DELETE | `/cart`               | Clear cart              |

Add item body:

```json
{
  "productId": 1,
  "quantity": 2
}
```

Update item body:

```json
{
  "quantity": 3
}
```

Set `quantity` to `0` to remove an item through the update endpoint.

## Database Models

The Prisma schema includes:

- `User` and `Address`
- `Session`
- `Category`
- `Product` and `ProductImage`
- `Inventory` and `StockMovement`
- `Cart` and `CartItem`
- `Order` and `OrderItem`

Most main records include timestamps, and several domain records support soft deletion using `deletedAt`.

## Response Format

Most successful API responses use this shape:

```json
{
  "error": false,
  "message": "operation completed successfully",
  "data": {}
}
```

Product listing also returns pagination metadata:

```json
{
  "error": false,
  "message": "products fetched successfully",
  "data": [],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "totalPages": 0
  }
}
```

Cart responses currently use:

```json
{
  "status": "success",
  "data": {}
}
```

Validation failures return HTTP `400` with an `errors` array describing the invalid request fields.

## Notes

- Passwords are hashed with Argon2 before storage.
- JWTs are signed with the private key in `certs/private.pem` and verified with `certs/public.pem`.
- Product deletion is implemented as a soft delete and marks the product inactive.
- Category deletion is implemented as a soft delete.
- Cart operations validate product availability against inventory.
