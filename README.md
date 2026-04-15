# Primetrade - Full-Stack Task Management Application

A scalable, production-ready REST API with authentication and role-based access control, featuring a modern React frontend.

## Features

- ✅ User authentication with JWT
- ✅ Role-based access control (User, Admin)
- ✅ Tasks CRUD with ownership validation
- ✅ MongoDB database with Mongoose models
- ✅ Input validation and error handling
- ✅ Swagger API documentation
- ✅ Docker containerization
- ✅ Responsive React frontend
- ✅ Protected routes and authentication
- ✅ Modern development setup (Vite)

## Quick Start

### Prerequisites

- Node.js v18+
- MongoDB 5.0+
- Docker & Docker Compose (optional)

### Local Development

1. **Setup Backend**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit .env with your database credentials
   npm run dev
   ```

2. **Setup Frontend**
   ```bash
   cd frontend
   npm install
   cp .env.example .env.local
   npm run dev
   ```

3. **Access the application**
   - Frontend: http://localhost:5173
   - Backend: http://localhost:5000
   - API Docs: http://localhost:5000/api/v1/docs

### Docker Deployment

```bash
# Copy and configure environment
cp .env.example .env

# Start all services
docker-compose up -d

# Access the application
# Frontend: http://localhost
# Backend API: http://localhost:5000
# API Docs: http://localhost:5000/api/v1/docs
```

## Project Structure

```
.
├── backend/              # Express.js API
│   ├── src/
│   │   ├── server.js     # Express app setup
│   │   ├── routes/       # API endpoints
│   │   ├── middleware/   # Auth, error handling
│   │   └── db/          # Database setup
│   ├── package.json
│   ├── .env.example
│   ├── Dockerfile
│   └── README.md
│
├── frontend/             # React + Vite
│   ├── src/
│   │   ├── api/         # API client & services
│   │   ├── pages/       # Page components
│   │   ├── components/  # Reusable components
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── .env.example
│   ├── Dockerfile
│   ├── nginx.conf
│   └── README.md
│
├── docker-compose.yml
├── SCALABILITY.md
└── README.md
```

## API Endpoints

### Authentication

```
POST /api/v1/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}

POST /api/v1/auth/login
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Tasks

```
POST /api/v1/tasks               # Create task (auth required)
GET /api/v1/tasks                # List tasks (auth required)
GET /api/v1/tasks/:id            # Get single task (auth required)
PUT /api/v1/tasks/:id            # Update task (owner or admin)
DELETE /api/v1/tasks/:id         # Delete task (owner or admin)
```

See [Swagger docs](http://localhost:5000/api/v1/docs) for complete API documentation.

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
```

## Authentication

JWT tokens are issued on registration and login. Include in requests:

```
Authorization: Bearer <token>
```

**Token expiration**: 7 days

## Role-Based Access Control

| Role | Permissions |
|------|-------------|
| User | Create own tasks, view/edit/delete own tasks |
| Admin | Create tasks, view/edit/delete all tasks |

## Configuration

### Backend (.env)
```
PORT=5000
MONGODB_URL=mongodb://localhost:27017/primetrade_db
JWT_SECRET=your-secret-key
NODE_ENV=development
```

### Frontend (.env.local)
```
VITE_API_URL=http://localhost:5000/api/v1
```

### Docker (.env)
```
PORT=5000
MONGODB_URL=mongodb://admin:changeme@mongo:27017/primetrade_db?authSource=admin
MONGO_INITDB_ROOT_USERNAME=admin
MONGO_INITDB_ROOT_PASSWORD=changeme
MONGO_DB=primetrade_db
JWT_SECRET=your-secret-key
NODE_ENV=production
VITE_API_URL=http://localhost:5000/api/v1
```

## Development

### Backend
- Framework: Express.js
- Database: MongoDB + Mongoose
- Auth: JWT (jsonwebtoken)
- Validation: express-validator
- Documentation: Swagger (swagger-jsdoc)
- Password hashing: bcryptjs

### Frontend
- Framework: React 18
- Build tool: Vite
- Routing: React Router v6
- HTTP client: Axios
- Styling: Inline CSS with responsive design

## Testing the API

### Register User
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
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Complete project",
    "description": "Finish the full-stack app",
    "status": "in-progress"
  }'
```

## Scalability

This application is designed to scale horizontally. See [SCALABILITY.md](./SCALABILITY.md) for:

- Load balancing strategies
- Redis caching layer
- Database replication and sharding
- Microservices architecture
- Monitoring and observability
- Production deployment scenarios

## Error Handling

| Status | Meaning |
|--------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad request (validation error) |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not found |
| 409 | Conflict (resource exists) |
| 500 | Server error |

## Security Best Practices

- ✅ Passwords hashed with bcryptjs (10 rounds)
- ✅ JWT tokens with expiration
- ✅ CORS enabled for frontend
- ✅ Input validation on all endpoints
- ✅ Role-based access control
- ✅ SQL injection protected (parameterized queries)
- ✅ Authorization checks on protected resources

**Production Recommendations**:
- Change JWT_SECRET to a strong random value
- Enable HTTPS
- Use environment-specific configurations
- Implement rate limiting
- Add request logging and monitoring
- Set up database backups
- Use managed PostgreSQL service
- Implement API versioning strategy

## License

MIT

## Support

For issues or questions, please check the individual README files in `/backend` and `/frontend` directories.
