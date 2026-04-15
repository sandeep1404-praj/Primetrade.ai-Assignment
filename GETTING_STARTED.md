# 🚀 Getting Started with Primetrade

Welcome to Primetrade! This guide will help you get up and running quickly.

## Choose Your Starting Point

### 1️⃣ I Want to Run It Immediately

**Option A: Docker (Recommended - 2 minutes)**
```bash
cp .env.example .env
docker-compose up -d
```
Then open:
- Frontend: http://localhost
- API Docs: http://localhost:5000/api/v1/docs

**Option B: Local Development (5-10 minutes)**
```bash
./setup.sh        # macOS/Linux
# OR
setup.bat         # Windows

# Then start in two terminals:
cd backend && npm run dev
cd frontend && npm run dev
```
Then open:
- Frontend: http://localhost:5173
- Backend: http://localhost:5000

### 2️⃣ I Want to Understand the Architecture

Read these in order:
1. **README.md** - Project overview and features
2. **ARCHITECTURE.md** - System design and data flow
3. **PROJECT_SUMMARY.md** - Complete feature breakdown

### 3️⃣ I Want to Deploy to Production

1. Choose your platform in **DEPLOYMENT.md**:
   - Heroku
   - AWS
   - DigitalOcean
   - Self-hosted

2. Follow the step-by-step guide

### 4️⃣ I Want API Documentation

Visit Swagger UI (when server is running):
```
http://localhost:5000/api/v1/docs
```

Or read **API.md** for complete documentation with examples.

### 5️⃣ I Want to Scale the Application

See **SCALABILITY.md** for:
- Horizontal scaling
- Caching strategies
- Database optimization
- Microservices path

---

## Quick Reference

| What? | Where? |
|-------|--------|
| Features & Overview | README.md |
| System Design | ARCHITECTURE.md |
| All Features | PROJECT_SUMMARY.md |
| API Endpoints | API.md |
| Deployment Options | DEPLOYMENT.md |
| Scaling Strategies | SCALABILITY.md |
| Common Commands | QUICK_REFERENCE.md |
| Backend Code | backend/src/ |
| Frontend Code | frontend/src/ |

---

## File Structure at a Glance

```
📦 Primetrade
├─ 📁 backend/                    # Node.js + Express API
│  ├─ src/
│  │  ├─ server.js               # Main app
│  │  ├─ routes/                 # API endpoints
│  │  ├─ middleware/             # Auth, error handling
│  │  └─ db/                     # Database setup
│  ├─ package.json
│  ├─ Dockerfile                 # Production
│  ├─ Dockerfile.dev             # Development
│  └─ README.md
│
├─ 📁 frontend/                   # React + Vite
│  ├─ src/
│  │  ├─ pages/                  # Register, Login, Dashboard
│  │  ├─ components/             # Protected routes
│  │  ├─ api/                    # API client
│  │  ├─ App.jsx
│  │  └─ main.jsx
│  ├─ package.json
│  ├─ vite.config.js
│  ├─ Dockerfile                 # Production
│  ├─ Dockerfile.dev             # Development
│  └─ README.md
│
├─ 📄 docker-compose.yml         # Production setup
├─ 📄 docker-compose.dev.yml     # Dev with Redis & caching
├─ 📄 .env.example               # Environment template
├─ 📄 setup.sh                   # Setup script (Linux/Mac)
├─ 📄 setup.bat                  # Setup script (Windows)
│
├─ 📚 Documentation
│  ├─ README.md                  # Project overview
│  ├─ QUICK_REFERENCE.md         # Commands & troubleshooting
│  ├─ ARCHITECTURE.md            # System design diagrams
│  ├─ API.md                     # API documentation
│  ├─ DEPLOYMENT.md              # Deployment guides
│  ├─ SCALABILITY.md             # Scaling strategies
│  └─ PROJECT_SUMMARY.md         # Complete feature list
│
├─ 🔧 CI/CD
│  └─ .github/workflows/ci-cd.yml

(44 files total)
```

---

## Essential Information

### Default URLs (Local)
| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000 |
| API Documentation | http://localhost:5000/api/v1/docs |
| Database | localhost:5432 |

### Test User Credentials
After registration, use any credentials:
```
Email: test@example.com
Password: password123 (min 6 chars)
```

### Database Credentials
```
User: postgres
Password: postgres
Database: primetrade_db
```

---

## Common Tasks

**Want to create a new task?**
1. Start the app (Docker or local)
2. Register/Login
3. Click "New Task"
4. Fill in title, description, status
5. Click "Create Task"

**Want to test the API?**
```bash
# See QUICK_REFERENCE.md for cURL examples
# Or visit Swagger docs: http://localhost:5000/api/v1/docs
```

**Want to modify the code?**
1. Backend: Edit `backend/src/routes/` or `backend/src/middleware/`
2. Frontend: Edit `frontend/src/pages/` or `frontend/src/components/`
3. Changes auto-reload in development mode

**Want to add a new endpoint?**
1. See `backend/README.md` for backend structure
2. Add route in `backend/src/routes/`
3. Test with Swagger docs

---

## Technology Stack

**Backend**: Node.js, Express, PostgreSQL, JWT, bcryptjs
**Frontend**: React, Vite, Axios, React Router
**DevOps**: Docker, Docker Compose, Nginx, GitHub Actions

---

## Next Steps

1. **Try it out**: Run the app with docker-compose
2. **Explore**: Register, login, create tasks
3. **Read docs**: Check ARCHITECTURE.md and API.md
4. **Customize**: Edit backend/frontend as needed
5. **Deploy**: Follow DEPLOYMENT.md for your platform
6. **Scale**: Reference SCALABILITY.md when ready

---

## Help & Troubleshooting

**Common Issues**:
1. Port already in use → See QUICK_REFERENCE.md
2. Database connection failed → Check .env file
3. Frontend can't reach backend → Check VITE_API_URL

**More Help**:
- See QUICK_REFERENCE.md for troubleshooting
- Check backend/README.md for API specifics
- Check frontend/README.md for UI specifics
- See docker-compose logs: `docker-compose logs -f`

---

## Key Features

✅ **User Management**
- Registration & Login
- Password hashing (bcryptjs)
- JWT tokens (7-day expiration)

✅ **Tasks Management**
- CRUD operations
- Ownership-based access
- Admin can view all tasks

✅ **Security**
- JWT authentication
- Role-based access control
- Input validation
- SQL injection protection
- Secure password hashing

✅ **Developer Features**
- Swagger API docs
- Hot reload in dev
- Docker ready
- Clean architecture

✅ **Scalability Ready**
- Connection pooling support
- Redis caching ready (docker-compose.dev.yml)
- Load balancer compatible
- Microservices migration path

---

## Duration Estimate

| Task | Time |
|------|------|
| Run with Docker | 2-3 min |
| Local setup | 5-10 min |
| Understanding architecture | 15-20 min |
| Making first code change | 5 min |
| Deployment to Heroku | 20-30 min |

---

## What You Get

✓ Production-ready REST API
✓ Modern React frontend
✓ Database with schema
✓ Authentication & authorization
✓ Docker containerization
✓ Comprehensive documentation
✓ Deployment guides for 5+ platforms
✓ Architecture for horizontal scaling
✓ GitHub Actions CI/CD setup
✓ API documentation (Swagger)

---

## Questions?

1. **"Is it production-ready?"** → Yes! Check DEPLOYMENT.md for your platform.
2. **"Can it scale?"** → Yes! See SCALABILITY.md for strategies.
3. **"How do I customize it?"** → Read the relevant README.md files.
4. **"What if I encounter an error?"** → See QUICK_REFERENCE.md troubleshooting.
5. **"How do I add more features?"** → Follow the existing code patterns in backend/frontend.

---

## Recommended Reading Order

1. ✅ **This file** (Getting Started)
2. 📖 **README.md** (Features overview)
3. 🏗️ **ARCHITECTURE.md** (How it works)
4. 🚀 **QUICK_REFERENCE.md** (Commands)
5. 📡 **API.md** (Endpoints)
6. 🌐 **DEPLOYMENT.md** (Going live)
7. 📈 **SCALABILITY.md** (Growing big)

---

## Let's Go! 🎉

```bash
# Option 1: Docker (fastest)
docker-compose up -d

# Option 2: Local
./setup.sh && cd backend && npm run dev

# Then open:
# http://localhost (Docker) or http://localhost:5173 (local)
```

**Happy coding!** 

Questions? Check the relevant .md file or review the code - it's well-documented and follows best practices.

---

**Version**: 1.0.0  
**Last Updated**: 2024  
**Status**: ✅ Production Ready
