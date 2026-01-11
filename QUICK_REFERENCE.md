# Quick Reference - Common Commands

## 🚀 Start Development

### Backend
```bash
cd backend
npm run dev
# Server: http://localhost:3001
```

### Frontend
```bash
cd frontend
npm run dev
# App: http://localhost:3000
```

### Both (in separate terminals)
```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

## 🗄️ Database Commands

### Setup Database
```bash
createdb vessify_db
```

### Generate Prisma Client
```bash
cd backend
npx prisma generate
```

### Push Schema to Database
```bash
cd backend
npx prisma db push
```

### View Database (Prisma Studio)
```bash
cd backend
npx prisma studio
# Opens at http://localhost:5555
```

### Seed Test Data
```bash
cd backend
npm run prisma:seed
```

### Reset Database (⚠️ Deletes all data)
```bash
cd backend
npx prisma db push --force-reset
```

## 🧪 Testing Commands

### Run All Tests
```bash
cd backend
npm test
```

### Run Tests with Coverage
```bash
cd backend
npm test -- --coverage
```

### Run Specific Test File
```bash
cd backend
npm test parser.test.ts
```

### Watch Mode
```bash
cd backend
npm test -- --watch
```

## 🔍 Verification Commands

### Check Setup
```bash
./verify-setup.sh
```

### Check TypeScript (Backend)
```bash
cd backend
npx tsc --noEmit
```

### Check TypeScript (Frontend)
```bash
cd frontend
npx tsc --noEmit
```

### Check Node Version
```bash
node --version
```

### Check PostgreSQL
```bash
pg_isready
psql -l | grep vessify_db
```

## 📦 Installation Commands

### Install Backend Dependencies
```bash
cd backend
npm install
```

### Install Frontend Dependencies
```bash
cd frontend
npm install
```

### Install Both
```bash
cd backend && npm install
cd ../frontend && npm install
```

### Clean Install (if having issues)
```bash
cd backend
rm -rf node_modules package-lock.json
npm install

cd ../frontend
rm -rf node_modules package-lock.json .next
npm install
```

## 🔑 Environment Setup

### Copy Environment Files
```bash
# Backend
cd backend
cp .env.example .env

# Frontend
cd frontend
cp .env.example .env.local
```

## 📝 API Testing with curl

### Health Check
```bash
curl http://localhost:3001/health
```

### Register User
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

### Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Extract Transaction
```bash
curl -X POST http://localhost:3001/api/transactions/extract \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Date: 11 Dec 2025\nDescription: STARBUCKS COFFEE MUMBAI\nAmount: -420.00\nBalance after transaction: 18,420.50"
  }'
```

### Get Transactions
```bash
curl -X GET http://localhost:3001/api/transactions \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 🛠️ Troubleshooting Commands

### Kill Process on Port
```bash
# Port 3000 (Frontend)
lsof -ti:3000 | xargs kill

# Port 3001 (Backend)
lsof -ti:3001 | xargs kill
```

### Clear Jest Cache
```bash
cd backend
npx jest --clearCache
```

### Clear npm Cache
```bash
npm cache clean --force
```

### Restart PostgreSQL
```bash
sudo systemctl restart postgresql
# or
brew services restart postgresql
```

### Check Logs
```bash
# Backend console output
cd backend
npm run dev | tee backend.log

# Frontend console output
cd frontend
npm run dev | tee frontend.log
```

## 📊 Production Build

### Build Backend
```bash
cd backend
npm run build
# Output in dist/
```

### Build Frontend
```bash
cd frontend
npm run build
# Output in .next/
```

### Start Production Backend
```bash
cd backend
npm start
```

### Start Production Frontend
```bash
cd frontend
npm start
```

## 🔄 Git Commands

### Initialize Repository
```bash
git init
git add .
git commit -m "Initial commit"
```

### Create Private Repository
```bash
# On GitHub: Create private repo
# Then:
git remote add origin YOUR_REPO_URL
git branch -M main
git push -u origin main
```

### Invite Collaborator
```bash
# On GitHub: Settings → Collaborators → Add @vessify-admin
```

## 📸 Screenshots / Screen Recording

### Take Screenshot (Linux)
```bash
gnome-screenshot -a
# or
flameshot gui
```

### Record Screen (Loom alternative)
```bash
# Install OBS Studio or SimpleScreenRecorder
sudo apt install simplescreenrecorder
```

## 🧹 Cleanup Commands

### Remove Generated Files
```bash
# Backend
cd backend
rm -rf dist/ node_modules/

# Frontend
cd frontend
rm -rf .next/ node_modules/
```

### Remove Database
```bash
dropdb vessify_db
```

## 🎯 Quick Workflow

### Daily Development
```bash
# 1. Start backend
cd backend && npm run dev

# 2. Start frontend (new terminal)
cd frontend && npm run dev

# 3. Open browser
# http://localhost:3000

# 4. Make changes, auto-reload works

# 5. Test changes
npm test
```

### Before Submission
```bash
# 1. Verify setup
./verify-setup.sh

# 2. Run tests
cd backend && npm test

# 3. Check TypeScript
cd backend && npx tsc --noEmit
cd frontend && npx tsc --noEmit

# 4. Build for production
cd backend && npm run build
cd frontend && npm run build

# 5. Test fresh clone
cd /tmp
git clone YOUR_REPO_URL
cd vessify
# Follow README instructions
```

## 📚 Documentation

### View in Browser
```bash
# Install markdown viewer
npm install -g markdown-preview

# View README
markdown-preview README.md
```

## 🔐 Generate Secrets

### For Production
```bash
# Generate random secret (32 chars)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Generate UUID
node -e "console.log(require('crypto').randomUUID())"
```

## 📦 Package Management

### Update Dependencies
```bash
cd backend
npm update

cd frontend
npm update
```

### Check Outdated Packages
```bash
npm outdated
```

### Audit Security
```bash
npm audit
npm audit fix
```

---

**Pro Tip:** Bookmark this file or keep it open in a tab for quick reference! 🚀
