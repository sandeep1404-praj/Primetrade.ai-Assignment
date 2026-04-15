# API Documentation

## Base URL

- Local: `http://localhost:5000/api/v1`
- Production: `https://api.yourdomain.com/api/v1`

## Authentication

All protected endpoints require JWT token in Authorization header:

```
Authorization: Bearer <token>
```

Tokens are valid for 7 days from issue.

## Endpoints

### Authentication

#### Register

Create a new user account.

```
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response** (201 Created):
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Errors**:
- 400: Validation failed (missing fields, invalid email, short password)
- 409: User already exists

#### Login

Authenticate and receive JWT token.

```
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response** (200 OK):
```json
{
  "message": "Login successful",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Errors**:
- 400: Validation failed
- 401: Invalid credentials

---

### Tasks

All task endpoints require authentication.

#### Create Task

Create a new task.

```
POST /tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Complete project",
  "description": "Finish the full-stack application",
  "status": "pending"
}
```

**Response** (201 Created):
```json
{
  "message": "Task created successfully",
  "task": {
    "id": 1,
    "title": "Complete project",
    "description": "Finish the full-stack application",
    "status": "pending",
    "user_id": 1,
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-01-15T10:30:00Z"
  }
}
```

**Request Body**:
- `title` (string, required): Task title
- `description` (string, optional): Task description
- `status` (string, optional): Task status - `pending`, `in-progress`, `completed` (default: `pending`)

**Errors**:
- 400: Validation failed (title required)
- 401: Unauthorized

#### Get All Tasks

Retrieve tasks based on user role.

```
GET /tasks
Authorization: Bearer <token>
```

**Response** (200 OK):
```json
{
  "message": "Tasks retrieved successfully",
  "tasks": [
    {
      "id": 1,
      "title": "Complete project",
      "description": "Finish the full-stack application",
      "status": "in-progress",
      "user_id": 1,
      "created_at": "2024-01-15T10:30:00Z",
      "updated_at": "2024-01-16T14:20:00Z"
    }
  ]
}
```

**Behavior**:
- **User role**: Returns only user's own tasks
- **Admin role**: Returns all tasks in the system

**Errors**:
- 401: Unauthorized

#### Get Single Task

Retrieve a specific task by ID.

```
GET /tasks/:id
Authorization: Bearer <token>
```

**Response** (200 OK):
```json
{
  "message": "Task retrieved successfully",
  "task": {
    "id": 1,
    "title": "Complete project",
    "description": "Finish the full-stack application",
    "status": "in-progress",
    "user_id": 1,
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-01-16T14:20:00Z"
  }
}
```

**Errors**:
- 400: Invalid task ID
- 401: Unauthorized
- 403: Forbidden (not owner or admin)
- 404: Task not found

#### Update Task

Update task details.

```
PUT /tasks/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated title",
  "description": "Updated description",
  "status": "completed"
}
```

**Response** (200 OK):
```json
{
  "message": "Task updated successfully",
  "task": {
    "id": 1,
    "title": "Updated title",
    "description": "Updated description",
    "status": "completed",
    "user_id": 1,
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-01-16T15:45:00Z"
  }
}
```

**Request Body**: All fields optional
- `title` (string): New task title
- `description` (string): New task description
- `status` (string): New task status

**Errors**:
- 400: Invalid task ID or status
- 401: Unauthorized
- 403: Forbidden (only owner or admin can update)
- 404: Task not found

#### Delete Task

Delete a task.

```
DELETE /tasks/:id
Authorization: Bearer <token>
```

**Response** (200 OK):
```json
{
  "message": "Task deleted successfully"
}
```

**Errors**:
- 400: Invalid task ID
- 401: Unauthorized
- 403: Forbidden (only owner or admin can delete)
- 404: Task not found

---

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request succeeded |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Validation error or invalid input |
| 401 | Unauthorized - Missing or invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Duplicate resource (email already exists) |
| 500 | Internal Server Error - Server error |

## Error Response Format

```json
{
  "error": "Error message describing what went wrong"
}
```

Or for validation errors:

```json
{
  "errors": [
    {
      "param": "email",
      "msg": "Valid email is required"
    }
  ]
}
```

## Rate Limiting

(To be implemented)

## Pagination

(To be implemented)

## Filtering

(To be implemented)

## Example cURL Requests

### Register

```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Create Task

```bash
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Complete project",
    "description": "Finish the full-stack application",
    "status": "pending"
  }'
```

### Get All Tasks

```bash
curl -X GET http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get Task by ID

```bash
curl -X GET http://localhost:5000/api/v1/tasks/1 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Update Task

```bash
curl -X PUT http://localhost:5000/api/v1/tasks/1 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "completed"
  }'
```

### Delete Task

```bash
curl -X DELETE http://localhost:5000/api/v1/tasks/1 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Interactive API Documentation

Visit the Swagger UI for interactive API documentation:

- Local: http://localhost:5000/api/v1/docs
- Production: https://api.yourdomain.com/api/v1/docs

You can test all endpoints directly from the Swagger interface.
