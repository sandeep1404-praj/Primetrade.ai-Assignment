# Quick Reference Guide

## Start Development

### Fastest Way (Docker)
```bash
docker-compose up -d
# Then visit http://localhost
```

### Local Development
```bash
# Terminal 1: Backend
cd backend
npm install
cp .env.example .env
npm run dev

# Terminal 2: Frontend
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

## URLs

| Service | URL | Default Credentials |
|---------|-----|-------------------|
| Frontend | http://localhost:5173 | - |
| Backend API | http://localhost:5000 | - |
| API Docs (Swagger) | http://localhost:5000/api/v1/docs | - |
| Database (MongoDB) | localhost:27017 | user: admin, pass: changeme |
| MongoDB UI (mongo-express) | http://localhost:8081 | - |
| Redis (dev) | localhost:6379 | - |

## Common Commands

### Backend
```bash
npm install          # Install dependencies
npm run dev          # Start dev server with hot-reload
npm test             # Run tests
npm run lint         # Run linter
npm start            # Start production server
```

### Frontend
```bash
npm install          # Install dependencies
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run linter
```

### Docker
```bash
docker-compose up -d                    # Start all services
docker-compose down                     # Stop all services
docker-compose logs -f backend          # View backend logs
docker-compose ps                       # List running containers
docker-compose exec postgres psql -U postgres -d primetrade_db  # Connect to DB
```

## Environment Setup

### Backend (.env)
```env
PORT=5000
MONGODB_URL=mongodb://localhost:27017/primetrade_db
JWT_SECRET=your-secret-key
NODE_ENV=development
```

### Frontend (.env.local)
```env
VITE_API_URL=http://localhost:5000/api/v1
```

### Docker (.env)
```env
PORT=5000
MONGODB_URL=mongodb://admin:changeme@mongo:27017/primetrade_db?authSource=admin
MONGO_INITDB_ROOT_USERNAME=admin
MONGO_INITDB_ROOT_PASSWORD=changeme
MONGO_DB=primetrade_db
JWT_SECRET=your-secret-key
NODE_ENV=production
VITE_API_URL=http://localhost:5000/api/v1
```

## API Quick Test

### Register
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Login (copy the token from response)
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Create Task
```bash
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Task",
    "description": "A test task",
    "status": "pending"
  }'
```

### Get Tasks
```bash
curl -X GET http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Database Queries (MongoDB)

### Connect to MongoDB
```bash
mongosh mongodb://localhost:27017/primetrade_db

# Or with authentication
mongosh "mongodb://admin:changeme@localhost:27017/primetrade_db?authSource=admin"
```

### View Users
```javascript
db.users.find()
db.users.find({ role: 'admin' })
db.users.findOne({ email: 'test@example.com' })
```

### View Tasks
```javascript
db.tasks.find()
db.tasks.find({ status: 'pending' })
db.tasks.find({ user_id: ObjectId('...') })
```

### Clear All Data
```javascript
db.tasks.deleteMany({})
db.users.deleteMany({})
```

### View Indexes
```javascript
db.users.getIndexes()
db.tasks.getIndexes()
```

### Drop Collection
```javascript
db.users.drop()
db.tasks.drop()
```

## Troubleshooting

### Port Already in Use
```bash
# Kill process on port 5000 (backend)
lsof -i :5000 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Kill process on port 5173 (frontend)
lsof -i :5173 | grep LISTEN | awk '{print $2}' | xargs kill -9
```

### Database Connection Error
```bash
# Check if MongoDB is running
mongosh

# Or with Docker
docker ps
docker-compose logs mongo

# Check MONGODB_URL in .env
cat backend/.env | grep MONGODB_URL

# Test connection directly
mongosh "mongodb://localhost:27017/primetrade_db"
```

### Node Modules Issues
```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Docker Issues
```bash
# Remove all containers
docker-compose down -v --remove-orphans

# Rebuild without cache
docker-compose build --no-cache

# Start fresh
docker-compose up -d
```

## File Structure

```
backend/src/
├── server.js              # Express app setup
├── routes/
│   ├── auth.js            # Auth endpoints
│   └── tasks.js           # Tasks endpoints
├── middleware/
│   ├── auth.js            # JWT & permissions
│   └── errorHandler.js    # Global error handling
└── db/
    └── index.js           # Database setup

frontend/src/
├── main.jsx               # Entry point
├── App.jsx                # App routing
├── api/
│   ├── client.js          # Axios instance
│   └── index.js           # API services
├── pages/
│   ├── Register.jsx
│   ├── Login.jsx
│   └── Dashboard.jsx
└── components/
    └── ProtectedRoute.jsx
```

## Key Concepts

### JWT Flow
1. User registers/logs in
2. Server returns JWT token
3. Client stores token in localStorage
4. Client includes token in Authorization header
5. Server validates token and user permissions

### Role-Based Access
- **User**: Can CRUD only their own tasks
- **Admin**: Can view and CRUD all tasks
- Enforced in middleware & routes

### Database Relationships
- Users (1) ← → (many) Tasks
- Tasks have user_id FK to users.id
- Cascade delete on user deletion

## Documentation Location

- **Full README**: `README.md`
- **API Reference**: `API.md`
- **Deployment Guide**: `DEPLOYMENT.md`
- **Scalability**: `SCALABILITY.md`
- **Backend Details**: `backend/README.md`
- **Frontend Details**: `frontend/README.md`

## Common Tasks

### Add New API Endpoint
1. Create route in `backend/src/routes/`
2. Define route handler with validation
3. Add Swagger comments above handler
4. Test with curl or Swagger UI

### Add New Frontend Page
1. Create component in `frontend/src/pages/`
2. Add route to `frontend/src/App.jsx`
3. Add navigation link
4. Use API client for data fetching

### Deploy to Production
1. See `DEPLOYMENT.md` for your platform
2. Update environment variables
3. Configure database
4. Run migrations
5. Deploy containers

### Scale Application
1. See `SCALABILITY.md`
2. Add Redis caching layer
3. Set up load balancer
4. Configure database replication
5. Move to microservices

## Support

1. Check error messages carefully
2. Review relevant README files
3. Check Docker logs: `docker-compose logs -f`
4. Test API with Swagger UI
5. Check database directly with psql

## Links

- Node.js: https://nodejs.org
- Express: https://expressjs.com
- React: https://react.dev
- Vite: https://vitejs.dev
- PostgreSQL: https://www.postgresql.org
- Docker: https://www.docker.com
- JWT: https://jwt.io

---

**Last Updated**: 2024
**Version**: 1.0.0
