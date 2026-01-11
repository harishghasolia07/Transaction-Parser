# Quick Start Guide

This guide will help you get the Vessify Transaction Extractor up and running in minutes.

## Prerequisites Check

Before starting, ensure you have:
- [ ] Node.js 18+ installed (`node --version`)
- [ ] PostgreSQL running (`psql --version`)
- [ ] npm installed (`npm --version`)

## One-Time Setup (5 minutes)

### 1. Database Setup

```bash
# Create the database
createdb vessify_db

# Or using psql
psql -U postgres
CREATE DATABASE vessify_db;
\q
```

### 2. Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Edit .env with your PostgreSQL credentials
# DATABASE_URL="postgresql://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/vessify_db?schema=public"

# Generate Prisma client and push schema to database
npx prisma generate
npx prisma db push

# Start backend server
npm run dev
```

Backend should now be running on `http://localhost:3001`

### 3. Frontend Setup (in a new terminal)

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Set up environment variables (optional, defaults are fine for local dev)
cp .env.example .env.local

# Start frontend server
npm run dev
```

Frontend should now be running on `http://localhost:3000`

## Testing the Application

### 1. Register a New User

1. Open `http://localhost:3000` in your browser
2. You'll be redirected to `/login`
3. Click "Register" link
4. Fill in:
   - Name: Test User
   - Email: test@example.com
   - Password: password123
   - Confirm Password: password123
5. Click "Register"
6. You'll be logged in automatically and redirected to the dashboard

### 2. Extract Transactions

Copy and paste these sample texts one by one:

**Sample 1:**
```
Date: 11 Dec 2025
Description: STARBUCKS COFFEE MUMBAI
Amount: -420.00
Balance after transaction: 18,420.50
```

**Sample 2:**
```
Uber Ride * Airport Drop
12/11/2025 → ₹1,250.00 debited
Available Balance → ₹17,170.50
```

**Sample 3:**
```
txn123 2025-12-10 Amazon.in Order #403-1234567-8901234 ₹2,999.00 Dr Bal 14171.50 Shopping
```

For each:
1. Paste the text into the textarea
2. Click "Parse & Save"
3. Watch the transaction appear in the table below
4. Notice the confidence score, category detection, and proper parsing

### 3. Test Multi-Tenancy (Data Isolation)

1. Open a new incognito window
2. Register a second user: test2@example.com
3. Add some transactions for this user
4. Switch back to the first user's window
5. Verify you can only see your own transactions
6. Try to access the other user's data via direct API calls (it should fail)

## Running Tests

```bash
cd backend
npm test
```

This runs all Jest tests including:
- ✅ Transaction parser tests (all 3 samples)
- ✅ API integration tests
- ✅ Data isolation tests

## Common Issues & Solutions

### "Cannot connect to database"
- Check PostgreSQL is running: `pg_isready`
- Verify DATABASE_URL in backend/.env
- Ensure database exists: `psql -l | grep vessify_db`

### "Port 3000 already in use"
- Change frontend port: `PORT=3001 npm run dev`
- Or kill the process: `lsof -ti:3000 | xargs kill`

### "Module not found" errors
- Delete node_modules and reinstall: `rm -rf node_modules && npm install`
- Clear npm cache: `npm cache clean --force`

### Prisma errors
- Regenerate client: `npx prisma generate`
- Reset database: `npx prisma db push --force-reset` (⚠️ deletes all data)

## Development Workflow

### Backend Changes
1. Make changes to backend code
2. Server auto-reloads (tsx watch)
3. Test changes at `http://localhost:3001`

### Frontend Changes
1. Make changes to frontend code
2. Next.js auto-reloads
3. Test changes at `http://localhost:3000`

### Database Schema Changes
1. Edit `backend/prisma/schema.prisma`
2. Run `npx prisma db push`
3. Run `npx prisma generate`
4. Restart backend server

## Project Structure Quick Reference

```
backend/
├── src/
│   ├── routes/          # API endpoints
│   ├── services/        # Business logic (parser)
│   ├── middleware/      # Auth middleware
│   └── lib/             # Utilities (prisma, auth)
├── prisma/
│   └── schema.prisma    # Database schema
└── .env                 # Environment variables

frontend/
├── app/
│   ├── page.tsx         # Dashboard
│   ├── login/           # Login page
│   └── register/        # Register page
├── components/ui/       # shadcn components
└── lib/                 # API client, auth context
```

## Next Steps

- [ ] Explore the API endpoints using Postman or curl
- [ ] Try parsing different transaction formats
- [ ] Check the database using Prisma Studio: `npx prisma studio`
- [ ] Read the full README.md for deployment instructions
- [ ] Review the code and tests to understand the implementation

## Need Help?

- Check the main README.md for detailed documentation
- Review the Requirements.md for project specifications
- Check logs in the terminal for error messages
- Ensure all environment variables are set correctly

---

Happy coding! 🚀
