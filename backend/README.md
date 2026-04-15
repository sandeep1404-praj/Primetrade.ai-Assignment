# Primetrade API

Scalable REST API with Authentication & Role-Based Access Control built with Node.js, Express, and MongoDB.

## Features

- User authentication with JWT
- Role-based access control (User, Admin)
- Tasks CRUD with access control
- Input validation with express-validator
- Global error handling
- Swagger API documentation
- MongoDB database with Mongoose models
- CORS enabled

## Prerequisites

- Node.js (v18+)
- MongoDB (v5.0+)
- npm

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials and JWT secret
   ```

3. **Start the server**
   ```bash
   # Development with auto-reload
   npm run dev

   # Production
   npm start
   ```

The server will run on `http://localhost:5000` and Swagger docs available at `http://localhost:5000/api/v1/docs`

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user

### Tasks
- `POST /api/v1/tasks` - Create task (auth required)
- `GET /api/v1/tasks` - List tasks (auth required, role-based filtering)
- `GET /api/v1/tasks/:id` - Get single task (auth required)
- `PUT /api/v1/tasks/:id` - Update task (owner or admin only)
- `DELETE /api/v1/tasks/:id` - Delete task (owner or admin only)

### Health
- `GET /health` - Health check

## Database Schema

### Users Collection
```mongodb
{
  _id: ObjectId,
  name: String (required),
  email: String (required, unique),
  password_hash: String (required),
  role: String [user, admin] (default: user),
  created_at: Date,
  updated_at: Date
}
```

### Tasks Collection
```mongodb
{
  _id: ObjectId,
  title: String (required),
  description: String,
  status: String [pending, in-progress, completed] (default: pending),
  user_id: ObjectId (FK → users._id),
  created_at: Date,
  updated_at: Date
}

Indexes:
- user_id (for faster queries)
- status
```

## Authentication

JWT tokens are issued on registration and login. Include the token in the Authorization header:
```
Authorization: Bearer <token>
```

Token expires in 7 days.

## Role-Based Access Control

- **User**: Can create, view, and modify only their own tasks
- **Admin**: Can view and modify all tasks

## Error Handling

All errors return appropriate HTTP status codes:
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (resource already exists)
- `500` - Internal Server Error
