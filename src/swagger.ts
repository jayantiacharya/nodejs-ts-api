// API documentation shown at /api-docs (Swagger UI)

// Change this to the path your auth router is mounted on, e.g. "/auth" or "/user"
const AUTH = "/auth";

const bookBody = {
  type: "object",
  required: ["name", "author", "publishYear"],
  properties: {
    name: { type: "string", example: "The Great Gatsby" },
    author: { type: "string", example: "F. Scott Fitzgerald" },
    publishYear: { type: "number", example: 1925 },
    description: { type: "string", example: "A classic novel" },
  },
};

const idParam = {
  name: "id",
  in: "path",
  required: true,
  description: "Book id (MongoDB _id)",
  schema: { type: "string", example: "6ad6cb4950805fe62166095c" },
};

const jsonBody = (schema: object) => ({
  required: true,
  content: { "application/json": { schema } },
});

export const swaggerSpec = {
  openapi: "3.0.0",
  info: {
    title: "Book Management API",
    version: "1.0.0",
    description:
      "REST API built with Node.js, Express, TypeScript and MongoDB.\n\n" +
      "**How to try it:** 1) Sign up, 2) Log in (this stores a `token` cookie in your browser), " +
      "3) Call the book endpoints. Roles: `visitor` (read only), `creator` (add and delete), `admin` (everything).\n\n" +
      "The server runs on a free plan, so the first request may take up to 50 seconds to wake it.",
  },
  servers: [{ url: "/api" }],
  tags: [
    { name: "Auth", description: "Signup, login and logout" },
    { name: "Books", description: "Book CRUD (role based)" },
  ],
  paths: {
    [`${AUTH}/signup`]: {
      post: {
        tags: ["Auth"],
        summary: "Create a new user",
        description: "`role` can be `creator` or `visitor`. Anything else (including `admin`) becomes `visitor`.",
        requestBody: jsonBody({
          type: "object",
          required: ["name", "email", "phone", "username", "password"],
          properties: {
            name: { type: "string", example: "Test User" },
            email: { type: "string", example: "test@example.com" },
            phone: { type: "string", example: "9800000000" },
            username: { type: "string", example: "testuser" },
            password: { type: "string", example: "pass1234" },
            role: { type: "string", enum: ["creator", "visitor"], example: "creator" },
          },
        }),
        responses: {
          "201": { description: "User created" },
          "400": { description: "A required field is missing" },
          "409": { description: "Email or username already in use" },
          "500": { description: "Server error" },
        },
      },
    },
    [`${AUTH}/login`]: {
      post: {
        tags: ["Auth"],
        summary: "Log in and receive a token cookie",
        requestBody: jsonBody({
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", example: "test@example.com" },
            password: { type: "string", example: "pass1234" },
          },
        }),
        responses: {
          "200": { description: "Login successful, `token` cookie is set (HttpOnly, 1 hour)" },
          "400": { description: "Email or password missing" },
          "401": { description: "Invalid email or password" },
          "500": { description: "Server error" },
        },
      },
    },
    [`${AUTH}/logout`]: {
      post: {
        tags: ["Auth"],
        summary: "Log out (clears the token cookie)",
        responses: {
          "200": { description: "Logout successful" },
          "500": { description: "Server error" },
        },
      },
    },
    "/book/get-books": {
      get: {
        tags: ["Books"],
        summary: "Get all books",
        description: "Log in first if this returns 401.",
        responses: {
          "200": { description: "List of books" },
          "401": { description: "Not logged in" },
          "500": { description: "Server error" },
        },
      },
    },
    "/book/add-book": {
      post: {
        tags: ["Books"],
        summary: "Add a book (creator or admin)",
        requestBody: jsonBody(bookBody),
        responses: {
          "201": { description: "Book added" },
          "401": { description: "Not logged in" },
          "403": { description: "Your role is not allowed to add books" },
          "500": { description: "Server error" },
        },
      },
    },
    "/book/update-book/{id}": {
      put: {
        tags: ["Books"],
        summary: "Update a book (admin only)",
        parameters: [idParam],
        requestBody: jsonBody(bookBody),
        responses: {
          "200": { description: "Book updated" },
          "401": { description: "Not logged in" },
          "403": { description: "Only admin can update books" },
          "404": { description: "Book not found" },
          "500": { description: "Server error" },
        },
      },
    },
    "/book/delete-book/{id}": {
      delete: {
        tags: ["Books"],
        summary: "Delete a book (creator or admin)",
        parameters: [idParam],
        responses: {
          "200": { description: "Book deleted" },
          "401": { description: "Not logged in" },
          "403": { description: "Your role is not allowed to delete books" },
          "404": { description: "Book not found" },
          "500": { description: "Server error" },
        },
      },
    },
  },
};