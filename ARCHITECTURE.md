# Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │            React Frontend (Vite)                         │   │
│  │  - Register/Login pages                                 │   │
│  │  - Dashboard with task management                       │   │
│  │  - JWT token storage (localStorage)                     │   │
│  │  - Axios HTTP client with interceptors                  │   │
│  └────────┬─────────────────────────────────────────────────┘   │
└───────────┼──────────────────────────────────────────────────────┘
            │ HTTP/REST
            │ Port: 5173 (dev) / 80 (prod)
            │
┌───────────▼──────────────────────────────────────────────────────┐
│                    LOAD BALANCER / PROXY                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Nginx Reverse Proxy / API Gateway                       │   │
│  │  - Route requests to backend                             │   │
│  │  - Load balancing (future)                               │   │
│  │  - SSL/TLS termination (production)                      │   │
│  └────────┬─────────────────────────────────────────────────┘   │
└───────────┼──────────────────────────────────────────────────────┘
            │ HTTP/REST
            │ Port: 5000
            │
┌───────────▼──────────────────────────────────────────────────────┐
│                      APPLICATION LAYER                           │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │           Express.js REST API (Node.js)                  │   │
│  │                                                           │   │
│  │  Routes:                                                 │   │
│  │  ├─ POST   /api/v1/auth/register                        │   │
│  │  ├─ POST   /api/v1/auth/login                           │   │
│  │  ├─ POST   /api/v1/tasks (create)                       │   │
│  │  ├─ GET    /api/v1/tasks (read)                         │   │
│  │  ├─ PUT    /api/v1/tasks/:id (update)                   │   │
│  │  └─ DELETE /api/v1/tasks/:id (delete)                   │   │
│  │                                                           │   │
│  │  Middleware:                                             │   │
│  │  ├─ JWT Authentication                                   │   │
│  │  ├─ Role-Based Access Control                            │   │
│  │  ├─ Input Validation                                     │   │
│  │  └─ Global Error Handler                                 │   │
│  │                                                           │   │
│  │  Documentation:                                          │   │
│  │  └─ Swagger/OpenAPI at /api/v1/docs                      │   │
│  └────┬─────────────────────────────────────────┬──────────┘   │
└───────┼────────────────────────────────────────┼────────────────┘
        │                                        │
        │ MongoDB Queries                        │ Cache Queries
        │ Port: 27017                            │ Port: 6379
        │                                        │
┌───────▼──────────────────────┐   ┌────────────▼──────────────────┐
│   MongoDB Database           │   │    Redis Cache (Optional)      │
│                              │   │                               │
│  Collections:                │   │  Cache:                       │
│  ├─ users                    │   │  ├─ JWT tokens                │
│  │  ├─ _id (ObjectId)       │   │  ├─ Task listings             │
│  │  ├─ name (String)        │   │  ├─ User sessions             │
│  │  ├─ email (String, UQ)   │   │  └─ Query results             │
│  │  ├─ password_hash        │   │                               │
│  │  ├─ role (String)        │   │  Default TTL: 5 minutes       │
│  │  └─ created_at (Date)    │   │  Persistence: No              │
│  │                          │   │                               │
│  ├─ tasks                   │   │  Used for:                    │
│  │  ├─ _id (ObjectId)      │   │  - Session management         │
│  │  ├─ title (String)      │   │  - Token blacklisting         │
│  │  ├─ description         │   │  - Query caching              │
│  │  ├─ status (String)     │   │  - Rate limiting              │
│  │  ├─ user_id (ObjectId)  │   │                               │
│  │  ├─ created_at (Date)   │   │                               │
│  │  └─ updated_at (Date)   │   │                               │
│  │                          │   │                               │
│  │ Mongoose Models          │   │ Optional in dev               │
│  │ Auto-initialized         │   │ docker-compose.dev.yml        │
│  └──────────────────────────┘   └───────────────────────────────┘
```

## Data Flow Diagram

### Authentication Flow

```
Client                          Backend                    Database
  │                               │                           │
  ├─ POST /auth/register ────────>│                           │
  │   {name, email, password}     │ Hash password             │
  │                               ├─ bcryptjs                 │
  │                               │                           │
  │                               ├─ INSERT user ────────────>│
  │                               │                           │
  │                               │<─ user_id            │
  │                               │                      │
  │                               ├─ Generate JWT       │
  │                               │   (sign {id, email, role})
  │                               │                      │
  │<─ 201 Created ────────────────┤                      │
  │   {user, token}               │                      │
  │                               │                      │
  ├─ Store token in localStorage │                      │
  │                               │                      │
  ├─ GET /tasks ─────────────────>│                      │
  │   Header: Auth Bearer token   │ Verify JWT           │
  │                               ├─ Extract user_id     │
  │                               │                      │
  │                               ├─ SELECT tasks ──────>│
  │                               │   WHERE user_id = X  │
  │                               │                      │
  │                               │<─ task rows    │
  │                               │                │
  │<─ 200 OK ──────────────────────┤                │
  │   {tasks: [...]}              │                │
```

### Task Creation Flow

```
Client                Backend                    Database                Redis
  │                    │                          │                       │
  ├─ POST /tasks ─────>│                          │                       │
  │ {title, desc,      │ Validate input           │                       │
  │  status}           ├─ Check JWT               │                       │
  │                    ├─ Verify permissions      │                       │
  │                    │                          │                       │
  │                    ├─ INSERT task ───────────>│                       │
  │                    │                          │ Insert & return       │
  │                    │                          │ new task_id           │
  │                    │<─ task created    │
  │                    │                   │
  │                    ├─ INVALIDATE cache ──────────────────────────────>│
  │                    │   Delete user's task cache  
  │                    │
  │<─ 201 Created ─────┤
  │  {task}            │
```

## Deployment Architecture

### Development (Local)

```
┌─────────────────────────────────────────┐
│         HOST MACHINE                    │
│                                         │
│  npm dev (backend)  │  npm dev (frontend)
│  localhost:5000     │  localhost:5173
│                                         │
│  MongoDB            │  In-Memory Cache
│  localhost:27017    │  (Optional Redis)
│                                         │
└─────────────────────────────────────────┘
```

### Docker Compose (Development/Staging)

```
┌─────────────────────────────────────────────────┐
│          Docker Network                         │
│                                                 │
│  ┌──────────┐  ┌────────┐  ┌──────────┐       │
│  │ Frontend │  │Backend │  │MongoDB   │       │
│  │(nginx:80)│  │Port:5000│  │Port:27017│       │
│  └──────────┘  └────────┘  └──────────┘       │
│                      │                          │
│                   (optional)                    │
│                 ┌──────────┐                    │
│                 │  Redis   │                    │
│                 │Port:6379 │                    │
│                 └──────────┘                    │
└─────────────────────────────────────────────────┘
```

### Production (Scaled)

```
┌─────────────────────────────────────────────────────────────────┐
│                    PRODUCTION INFRASTRUCTURE                    │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              CDN / CloudFront                            │  │
│  │          (Static assets cache)                          │  │
│  └────────────────────────────┬─────────────────────────────┘  │
│                               │                                │
│  ┌────────────────────────────▼─────────────────────────────┐  │
│  │         Load Balancer (Nginx / AWS ALB)                 │  │
│  │      (Round-robin, Health checks)                       │  │
│  └────────────────────────────┬─────────────────────────────┘  │
│                               │                                │
│       ┌───────────────────────┼───────────────────────┐        │
│       │                       │                       │        │
│  ┌────▼────┐  ┌─────────┐  ┌──▼────┐       ┌──────────────┐  │
│  │Backend-1│  │Backend-2│  │Backend-3│     │Nginx Frontend│  │
│  │Port:5000│  │Port:5000│  │Port:5000│     │Port:80/443   │  │
│  └────┬────┘  └────┬────┘  └────┬───┘      └──────────────┘  │
│       │            │            │                             │
│       └────────────┼────────────┘                             │
│                    │   (Connection pooling)                   │
│                    │                                          │
│       ┌────────────▼────────────┐                             │
│       │   PgBouncer / Proxy     │                             │
│       │   (Connection Pool)     │                             │
│       └────────────┬────────────┘                             │
│                    │                                          │
│  ┌─────────────────┼─────────────────┐                        │
│  │                 │                 │                        │
│  ▼                 ▼                 ▼                        │
│ Primary DB    Replica DB 1      Replica DB 2                 │
│ (Read/Write)  (Read-only)       (Read-only)                  │
│                                                               │
│  ┌───────────────────────────────────────────────────────┐   │
│  │         Managed Redis Cluster                         │   │
│  │    (Session cache, Token blacklist, Query cache)      │   │
│  └───────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌───────────────────────────────────────────────────────┐   │
│  │         Monitoring & Logging                          │   │
│  │  - Prometheus  - Grafana  - ELK Stack - CloudWatch   │   │
│  └───────────────────────────────────────────────────────┘   │
│                                                               │
└─────────────────────────────────────────────────────────────────┘
```

## Request Flow Example

```
User Action: Click "Create Task"
     │
     ▼
[Frontend]
  1. User fills task form
  2. Validates input locally
  3. Makes POST /api/v1/tasks request
  4. Includes JWT token in Authorization header
     │
     ▼
[Load Balancer] (in production)
  Routes to available backend instance
     │
     ▼
[Backend - Express]
  1. Receives request
  2. authMiddleware validates JWT token
  3. Extracts user_id from token
  4. Routes to POST /tasks handler
  5. Validates input with express-validator
  6. Creates task in database
     │
     ▼
[MongoDB]
  1. INSERT new document into tasks collection
  2. Returns document with ObjectId
     │
     ▼
[Redis] (optional)
  Invalidates user's task cache
     │
     ▼
[Backend Response]
  Returns 201 with created task
     │
     ▼
[Frontend]
  1. Receives response
  2. Updates task list in UI
  3. Shows success message
  4. Clears form
     │
     ▼
User sees new task in dashboard
```

## Error Handling Flow

```
Request Received
     │
     ▼
[Routing]
  Match route → Call handler
     │
     ▼
[Validation]
  Check input format and required fields
     │
     ├─ Invalid? ─────────────────────┐
     │                                 │
     ▼ Valid                           ▼
[Database]                      [Error Handler]
  Query database                Response 400
                                {errors: [...]}
     │
     ├─ Success? ────────────────────┐
     │                                 │
     ▼ No                              ▼
  Error from DB                  [Error Handler]
     │                           Response 409/500
     ▼
  [Authorization Check]
  User owns resource?
     │
     ├─ No? ──────────────────────────┐
     │                                 │
     ▼ Yes                             ▼
  Proceed                        [Error Handler]
     │                           Response 403
     ▼
  Response 200
```

## Technology Interactions

```
React → Axios → Express → MongoDB
  │               │          │
  └─ Router       └─ Middleware ─ SQL Queries
     Navigation      JWT Auth
                     Validation
                     Error Handling

Frontend ◄─────► Backend ◄─────► Database
(Port 5173)      (Port 5000)    (Port 5432)
  ↓
localStorage
(JWT tokens)
```

## Component Dependencies

```
App.jsx
  ├─ React Router
  │   ├─ Register.jsx
  │   │   └─ authAPI.register()
  │   ├─ Login.jsx
  │   │   └─ authAPI.login()
  │   └─ Dashboard.jsx (Protected)
  │       └─ ProtectedRoute
  │           └─ tasksAPI (CRUD)
  │
  └─ API Client (Axios)
       ├─ JWT Interceptor
       └─ Error Handler
```

## Database Relationships

```
                    ┌───────────────┐
                    │    USERS      │
                    ├───────────────┤
                    │ _id (ObjectId)│
                    │ name          │
                    │ email (UQ)    │◄───────────┐
                    │ password_hash │            │
                    │ role          │            │
                    │ created_at    │            │
                    └───────────────┘            │
                           ▲                    │
                           │ (1:N)              │
                           │                    │
                    ┌───────┴──────────┐        │
                    │      TASKS       │        │
                    ├──────────────────┤        │
                    │ _id (ObjectId)   │        │
                    │ title            │────────┘
                    │ description      │ user_id (ObjectId)
                    │ status           │
                    │ created_at       │
                    │ updated_at       │
                    └──────────────────┘
```

---

**Note**: This architecture is designed to be scalable and can evolve from
development (local) → staging (docker-compose) → production (distributed, load-balanced).

See SCALABILITY.md for advanced scaling patterns.
