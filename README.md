# Book Management REST API
 Backend project built with **Node.js, Express, TypeScript and MongoDB**. It exposes REST endpoints to manage a collection of books (CRUD), with user signup and login using JWT cookies, and role-based access control on protected routes.

## Tech Stack

- **Node.js** and **Express**: server and routing
- **TypeScript**: type safety for request handlers and models
- **MongoDB Atlas** with **Mongoose**: database and data modelling
- **bcrypt**: password hashing
- **jsonwebtoken (JWT)** and **cookie-parser**: authentication with HttpOnly cookies
- **dotenv**: environment variable management
- **CORS**: cross-origin request handling
- **Postman**: API testing

## Features

- [x] Express server with TypeScript setup
- [x] MongoDB Atlas connection with error handling
- [x] `Book` and `User` models (Mongoose schema + TypeScript interface)
- [x] Router, controller and model separation
- [x] Add a book
- [x] Delete a book
- [x] User signup with password hashing (bcrypt)
- [x] Login with JWT stored in an HttpOnly cookie
- [x] Authentication middleware (verifies the token from the cookie)
- [x] Role-based access control (`admin` / `creator` / `visitor`)
- [x]  Get all books
- [x]  Update a book
- [x]  Input validation and safer signup (role not chosen by the client)
- [ ] Deployment

## API Endpoints

Base URL (local): `http://localhost:5000/api`

### Books (`/api/book`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `GET` | `/get-books` | Get all books | _in progress_ |
| `POST` | `/add-book` | Add a new book | _set per your routes_ |
| `PUT` | `/update-book/:id` | Update a book by id | _in progress_ |
| `DELETE` | `/delete-book/:id` | Delete a book by id | _set per your routes_ |

### Auth (`/api/<auth-prefix>`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/signup` | Create a user (password is hashed before saving) |
| `POST` | `/login` | Log in, sets a `token` cookie (valid for 1 hour) |

> Replace `<auth-prefix>` with the path your auth router is mounted on in `routes/index.ts`, and fill the **Access** column with the roles each book route allows.

### Example: add a book

**Request** `POST /api/book/add-book`

```json
{
  "name": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "publishYear": 1925,
  "description": "A classic novel"
}
```

**Response** `201 Created`

```json
{
  "success": true,
  "message": "Book added successfully",
  "data": {
    "name": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "publishYear": 1925,
    "description": "A classic novel",
    "_id": "6ad6cb4950805fe62166095c",
    "__v": 0
  }
}
```

### Example: login

**Request** `POST /api/<auth-prefix>/login`

```json
{
  "email": "user@example.com",
  "password": "your-password"
}
```

**Response** `200 OK` (also sets an HttpOnly `token` cookie)

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "id": "...",
    "email": "user@example.com",
    "role": "creator"
  }
}
```

The password is never returned. Protected routes read the token from the cookie, so in Postman log in first and the cookie is sent automatically on later requests.

### Status codes used

| Code | Meaning |
|------|---------|
| `200` | Request succeeded |
| `201` | Resource created |
| `400` | Bad request (missing or invalid data) |
| `401` | Not logged in, wrong credentials, or invalid/expired token |
| `403` | Logged in, but the role is not allowed to do this |
| `404` | Resource not found |
| `500` | Server or database error |

## Authentication and Authorization

1. **Signup:** the password is hashed with bcrypt before it is saved.
2. **Login:** the password is compared with `bcrypt.compare`. On success a JWT (payload: `id`, `role`; expires in 1 hour) is signed with `JWT_SECRET` and sent as an HttpOnly cookie.
3. **Auth middleware:** reads the `token` cookie, verifies it, and attaches the user to the request. No valid token means `401`.
4. **Role check:** compares the role from the token with the roles allowed on the route. A role that is not allowed means `403`.

Roles: `admin`, `creator`, `visitor`.

## Project Structure

```
nodejs-ts-api/
├── src/
│   ├── controllers/
│   │   ├── authController.ts   # signup and login logic
│   │   └── bookController.ts   # book request handling logic
│   ├── models/
│   │   ├── Book.ts             # Book schema and model
│   │   └── User.ts             # User schema and model
│   ├── routes/
│   │   ├── index.ts            # combines all routers
│   │   ├── authRoute.ts        # auth endpoints
│   │   └── bookRoute.ts        # book endpoints
│   ├── utils/
│   │   ├── db.ts               # MongoDB connection
│   │   ├── middlewares.ts      # authentication middleware
│   │   └── roles.ts            # roles and role checks
│   └── index.ts                # app entry point, middleware, server start
├── .env                        # environment variables (not committed)
├── .gitignore
├── package.json
└── tsconfig.json
```

**Request flow:** `Client → index.ts (middleware) → routes → auth/role middleware → controller → model → MongoDB → response`

## Getting Started

### Prerequisites

- Node.js installed
- A MongoDB Atlas cluster (or a local MongoDB instance)

### Installation

```bash
git clone https://github.com/jayantiacharya/nodejs-ts-api.git
cd nodejs-ts-api
npm install
```

### Environment variables

Create a `.env` file in the project root:

```
PORT=5000
HOST_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_secret_string
```

Never commit `.env`. It is listed in `.gitignore`.

### Run in development

```bash
npm run dev
```

The server starts on `http://localhost:5000`.

## What I Learned

- How Node.js and Express work, and how to create a server
- Using middleware (`express.json()`, `cors`, `cookie-parser`)
- Setting up TypeScript in a Node.js project
- Modelling data with Mongoose schemas and TypeScript interfaces
- Structuring a backend with routes, controllers and models
- Using `async/await` and `try/catch` for database operations
- Connecting to MongoDB Atlas and debugging connection issues (IP whitelist, environment variables)
- Using route parameters (`req.params`) and request bodies (`req.body`)
- Hashing passwords with bcrypt and never returning them in responses
- Authenticating with JWT stored in HttpOnly cookies
- Writing custom middleware for authentication and role-based authorization (401 vs 403)
- Testing APIs with Postman
- Using Git and GitHub with feature branches and pull requests

## Author

**Jayanti Acharya**
GitHub: [@jayantiacharya](https://github.com/jayantiacharya)
