#!/bin/bash

# Primetrade - Setup Script
# This script helps set up the development environment

set -e

echo "🚀 Primetrade Setup Script"
echo "========================="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v18+"
    exit 1
fi

echo "✓ Node.js version: $(node --version)"

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
    echo ""
    echo "⚠️  PostgreSQL is not installed globally"
    echo "Continuing... (you'll need to set up the database separately or use Docker)"
else
    echo "✓ PostgreSQL version: $(psql --version)"
fi

echo ""
echo "📦 Installing backend dependencies..."
cd backend
npm install
echo "✓ Backend dependencies installed"

echo ""
echo "📦 Installing frontend dependencies..."
cd ../frontend
npm install
echo "✓ Frontend dependencies installed"

cd ..

echo ""
echo "📋 Setting up environment files..."

if [ ! -f backend/.env ]; then
    cp backend/.env.example backend/.env
    echo "✓ Created backend/.env (update with your credentials)"
else
    echo "• backend/.env already exists"
fi

if [ ! -f frontend/.env.local ]; then
    cp frontend/.env.example frontend/.env.local
    echo "✓ Created frontend/.env.local"
else
    echo "• frontend/.env.local already exists"
fi

if [ ! -f .env ]; then
    cp .env.example .env
    echo "✓ Created .env (for Docker setup)"
else
    echo "• .env already exists"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "📝 Next steps:"
echo ""
echo "1. Update database credentials in backend/.env:"
echo "   nano backend/.env"
echo ""
echo "2. Start PostgreSQL (if not using Docker):"
echo "   psql -U postgres -c 'CREATE DATABASE primetrade_db;'"
echo ""
echo "3. Start the backend:"
echo "   cd backend && npm run dev"
echo ""
echo "4. In a new terminal, start the frontend:"
echo "   cd frontend && npm run dev"
echo ""
echo "5. Open http://localhost:5173 in your browser"
echo ""
echo "📚 Or use Docker for quick setup:"
echo "   docker-compose up -d"
echo ""
echo "🎯 Access points:"
echo "   Frontend: http://localhost:5173"
echo "   Backend API: http://localhost:5000"
echo "   API Docs: http://localhost:5000/api/v1/docs"
echo ""
