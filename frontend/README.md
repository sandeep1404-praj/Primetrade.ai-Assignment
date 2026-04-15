# Primetrade Frontend

Modern React application built with Vite for task management with authentication.

## Features

- User registration and login
- JWT-based authentication
- Protected dashboard with task management
- Create, read, update, and delete tasks
- Role-based visibility (users see their tasks, admins see all)
- Responsive design with inline CSS

## Prerequisites

- Node.js (v18+)
- npm

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

   Access the application at `http://localhost:5173`

4. **Build for production**
   ```bash
   npm run build
   npm run preview
   ```

## Project Structure

```
src/
├── api/               # API client and service functions
│   ├── client.js      # Axios instance with interceptors
│   └── index.js       # Auth and tasks API endpoints
├── components/        # Reusable components
│   └── ProtectedRoute.jsx
├── pages/            # Page components
│   ├── Register.jsx
│   ├── Login.jsx
│   └── Dashboard.jsx
├── App.jsx           # Main app with routing
└── main.jsx          # Entry point
```

## Pages

- **Register** (`/register`) - Create a new account
- **Login** (`/login`) - Sign in to existing account
- **Dashboard** (`/dashboard`) - Manage tasks (protected)

## API Integration

The frontend communicates with the backend API at `/api/v1` endpoints:

- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `GET /tasks` - List tasks
- `POST /tasks` - Create task
- `PUT /tasks/:id` - Update task
- `DELETE /tasks/:id` - Delete task

Authentication is handled via JWT tokens stored in localStorage.

## Features Details

### Authentication Flow

1. User registers/logs in
2. Receives JWT token from server
3. Token stored in localStorage
4. Automatically included in Authorization header for all requests
5. Invalid/expired tokens trigger redirect to login

### Task Management

- **Create**: Click "New Task" button in dashboard
- **Read**: Display all user's tasks (admins see all)
- **Update**: Click "Edit" button on task card
- **Delete**: Click "Delete" button on task card with confirmation

### Error Handling

- Validation errors displayed inline
- API errors shown as alert messages
- Failed authentication redirects to login
- Network errors caught and displayed
