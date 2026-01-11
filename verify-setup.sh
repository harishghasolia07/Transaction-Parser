#!/bin/bash

# Vessify Setup Verification Script
# This script checks if all prerequisites and setup steps are completed

echo "🔍 Vessify Setup Verification"
echo "=============================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Track overall status
ALL_OK=true

# Check Node.js
echo -n "Checking Node.js... "
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo -e "${GREEN}✓${NC} Found $NODE_VERSION"
else
    echo -e "${RED}✗${NC} Node.js not found. Please install Node.js 18+"
    ALL_OK=false
fi

# Check npm
echo -n "Checking npm... "
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo -e "${GREEN}✓${NC} Found v$NPM_VERSION"
else
    echo -e "${RED}✗${NC} npm not found"
    ALL_OK=false
fi

# Check PostgreSQL
echo -n "Checking PostgreSQL... "
if command -v psql &> /dev/null; then
    PG_VERSION=$(psql --version | awk '{print $3}')
    echo -e "${GREEN}✓${NC} Found v$PG_VERSION"
else
    echo -e "${RED}✗${NC} PostgreSQL not found. Please install PostgreSQL"
    ALL_OK=false
fi

echo ""
echo "📁 Checking Project Structure"
echo "=============================="

# Check backend directory
echo -n "Backend directory... "
if [ -d "backend" ]; then
    echo -e "${GREEN}✓${NC} Found"
else
    echo -e "${RED}✗${NC} Missing"
    ALL_OK=false
fi

# Check frontend directory
echo -n "Frontend directory... "
if [ -d "frontend" ]; then
    echo -e "${GREEN}✓${NC} Found"
else
    echo -e "${RED}✗${NC} Missing"
    ALL_OK=false
fi

# Check backend node_modules
echo -n "Backend dependencies... "
if [ -d "backend/node_modules" ]; then
    echo -e "${GREEN}✓${NC} Installed"
else
    echo -e "${YELLOW}⚠${NC} Not installed. Run: cd backend && npm install"
    ALL_OK=false
fi

# Check frontend node_modules
echo -n "Frontend dependencies... "
if [ -d "frontend/node_modules" ]; then
    echo -e "${GREEN}✓${NC} Installed"
else
    echo -e "${YELLOW}⚠${NC} Not installed. Run: cd frontend && npm install"
    ALL_OK=false
fi

# Check backend .env
echo -n "Backend .env file... "
if [ -f "backend/.env" ]; then
    echo -e "${GREEN}✓${NC} Found"
else
    echo -e "${YELLOW}⚠${NC} Not found. Run: cd backend && cp .env.example .env"
    ALL_OK=false
fi

# Check frontend .env.local
echo -n "Frontend .env.local... "
if [ -f "frontend/.env.local" ]; then
    echo -e "${GREEN}✓${NC} Found"
else
    echo -e "${YELLOW}⚠${NC} Not found (optional). Run: cd frontend && cp .env.example .env.local"
fi

# Check Prisma client
echo -n "Prisma client... "
if [ -d "backend/node_modules/.prisma/client" ]; then
    echo -e "${GREEN}✓${NC} Generated"
else
    echo -e "${YELLOW}⚠${NC} Not generated. Run: cd backend && npx prisma generate"
    ALL_OK=false
fi

echo ""
echo "🗄️  Checking Database"
echo "=============================="

# Check if PostgreSQL is running
echo -n "PostgreSQL service... "
if pg_isready &> /dev/null; then
    echo -e "${GREEN}✓${NC} Running"
    
    # Check if database exists
    echo -n "vessify_db database... "
    if psql -lqt | cut -d \| -f 1 | grep -qw vessify_db; then
        echo -e "${GREEN}✓${NC} Found"
    else
        echo -e "${YELLOW}⚠${NC} Not found. Run: createdb vessify_db"
        ALL_OK=false
    fi
else
    echo -e "${RED}✗${NC} Not running. Please start PostgreSQL"
    ALL_OK=false
fi

echo ""
if [ "$ALL_OK" = true ]; then
    echo -e "${GREEN}✅ All checks passed! You're ready to start.${NC}"
    echo ""
    echo "To start the application:"
    echo "1. Terminal 1: cd backend && npm run dev"
    echo "2. Terminal 2: cd frontend && npm run dev"
    echo "3. Open http://localhost:3000 in your browser"
else
    echo -e "${YELLOW}⚠️  Some checks failed. Please fix the issues above.${NC}"
    echo ""
    echo "Quick fix commands:"
    echo "  cd backend && npm install && npx prisma generate && npx prisma db push"
    echo "  cd frontend && npm install"
fi

echo ""
