# Vessify Transaction Extractor

A production-realistic personal finance transaction extractor with authentication, authorization, multi-tenancy, and data isolation built with Hono, Better Auth, PostgreSQL, Prisma, Next.js 15, and shadcn/ui.

## 🚀 Features

- **Secure Authentication**: Email/password authentication using Better Auth with JWT support
- **Multi-Tenancy**: Organization-based data isolation ensuring users can only access their own transactions
- **Transaction Parsing**: Intelligent extraction of transaction details from various bank statement formats
- **Cursor-Based Pagination**: Efficient and scalable pagination for large datasets
- **Modern UI**: Clean, responsive interface built with Next.js 15 App Router and shadcn/ui
- **Type Safety**: Full TypeScript coverage across backend and frontend
- **Database Indexes**: Optimized queries with proper indexing on userId, organizationId, and dates
- **Confidence Scoring**: AI-powered confidence metrics for parsed transactions

## 📋 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Hono + TypeScript |
| Database | PostgreSQL + Prisma ORM |
| Auth (Backend) | Better Auth with JWT |
| Auth (Frontend) | Better Auth Client + Context API |
| Frontend | Next.js 15 (App Router) + TypeScript |
| UI Library | shadcn/ui + Tailwind CSS |
| Testing | Jest |

## 📁 Project Structure

```
Vessify/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Database schema with multi-tenancy
│   ├── src/
│   │   ├── __tests__/             # Jest tests
│   │   │   ├── parser.test.ts
│   │   │   ├── api.test.ts
│   │   │   └── isolation.test.ts
│   │   ├── lib/
│   │   │   ├── auth.ts            # Better Auth configuration
│   │   │   └── prisma.ts          # Prisma client
│   │   ├── middleware/
│   │   │   └── auth.ts            # Authentication middleware
│   │   ├── routes/
│   │   │   ├── auth.ts            # Auth endpoints
│   │   │   └── transactions.ts   # Transaction endpoints
│   │   ├── services/
│   │   │   └── parser.ts          # Transaction parsing logic
│   │   └── index.ts               # Hono server
│   ├── .env                       # Environment variables
│   ├── .env.example               # Example environment variables
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── app/
│   │   ├── login/
│   │   │   └── page.tsx           # Login page
│   │   ├── register/
│   │   │   └── page.tsx           # Registration page
│   │   ├── layout.tsx             # Root layout with AuthProvider
│   │   └── page.tsx               # Dashboard
│   ├── components/
│   │   └── ui/                    # shadcn/ui components
│   ├── lib/
│   │   ├── api.ts                 # Axios client with interceptors
│   │   ├── auth-context.tsx       # Auth context provider
│   │   └── utils.ts               # Utility functions
│   ├── .env.local                 # Local environment variables
│   ├── .env.example               # Example environment variables
│   └── package.json
└── Requirements.md                # Project requirements
```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js 18+ (Node.js 20+ recommended for best compatibility)
- PostgreSQL 12+
- npm or yarn

### Backend Setup

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and update the following:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/vessify_db?schema=public"
   BETTER_AUTH_SECRET="your-super-secret-key-change-in-production-min-32-chars"
   JWT_SECRET="your-jwt-secret-key-change-in-production"
   ```

4. **Create the PostgreSQL database:**
   ```bash
   createdb vessify_db
   ```
   
   Or using psql:
   ```sql
   CREATE DATABASE vessify_db;
   ```

5. **Run Prisma migrations:**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

6. **Start the backend server:**
   ```bash
   npm run dev
   ```
   
   Backend will run on `http://localhost:3001`

### Frontend Setup

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   
   The default values should work for local development:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your-nextauth-secret-change-in-production
   ```

4. **Start the frontend development server:**
   ```bash
   npm run dev
   ```
   
   Frontend will run on `http://localhost:3000`

## 🧪 Running Tests

Navigate to the backend directory and run:

```bash
cd backend
npm test
```

This will run all Jest tests including:
- Transaction parser tests (all 3 sample formats)
- API integration tests
- Data isolation tests

## 👥 Test Users

After setup, you can create test users through the registration page or use these pre-created credentials (if you seed the database):

**User 1:**
- Email: user1@test.com
- Password: password123
- Organization: User1's Organization

**User 2:**
- Email: user2@test.com
- Password: password123
- Organization: User2's Organization

Each user is isolated to their own organization and cannot access other users' transactions.

## 🔐 Authentication & Multi-Tenancy Approach

### Better Auth Integration

The application uses Better Auth for core authentication logic:

1. **User Registration**: Users register with email/password. Better Auth handles password hashing using bcrypt.

2. **Organization Creation**: Upon registration, an organization is automatically created for the user, and they're assigned as the owner.

3. **Session Management**: Better Auth manages JWT sessions with 7-day expiry. The frontend stores the token and includes it in all API requests via axios interceptors.

4. **Data Isolation**: All transaction queries filter by both `userId` and `organizationId`, ensuring true multi-tenancy at the database level.

### Scalability & Isolation Strategy

- **Database Indexes**: Created on `userId`, `organizationId`, `createdAt`, and `date` columns for optimal query performance
- **Cursor-Based Pagination**: Implemented for the transactions list to handle large datasets efficiently
- **Prisma Relations**: Proper foreign key constraints ensure referential integrity
- **Middleware Protection**: All transaction endpoints are protected by authentication middleware
- **Organization Scoping**: Every transaction is scoped to an organization, preventing cross-tenant data leaks

## 🎯 Sample Transaction Formats

The parser handles all three required formats:

**Sample 1 - Standard Format:**
```
Date: 11 Dec 2025
Description: STARBUCKS COFFEE MUMBAI
Amount: -420.00
Balance after transaction: 18,420.50
```

**Sample 2 - Indian Rupee Format:**
```
Uber Ride * Airport Drop
12/11/2025 → ₹1,250.00 debited
Available Balance → ₹17,170.50
```

**Sample 3 - Messy Format:**
```
txn123 2025-12-10 Amazon.in Order #403-1234567-8901234 ₹2,999.00 Dr Bal 14171.50 Shopping
```

## 📊 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and receive JWT token
- `POST /api/auth/logout` - Logout (invalidate session)
- `GET /api/auth/me` - Get current user info

### Transactions

- `POST /api/transactions/extract` - Parse and save transaction (protected)
- `GET /api/transactions` - Get user's transactions with pagination (protected)
- `GET /api/transactions/:id` - Get single transaction (protected)

## 🎨 UI Components

Built with shadcn/ui for a modern, accessible interface:
- **Forms**: Input, Label, Textarea components with validation
- **Cards**: Organized layout for transaction extractor and list
- **Tables**: Responsive table with proper styling for transaction display
- **Buttons**: Loading states and disabled states for better UX

## 🔒 Security Features

1. **Password Hashing**: Better Auth uses bcrypt for secure password storage
2. **JWT Tokens**: Secure, signed tokens with expiration
3. **CORS Protection**: Configured to only allow requests from the frontend origin
4. **SQL Injection Prevention**: Prisma ORM provides parameterized queries
5. **Organization-Level Isolation**: Every query filters by organizationId
6. **Protected Routes**: Middleware ensures only authenticated users can access transaction endpoints

## 📈 Performance Optimizations

- **Database Indexes**: On userId, organizationId, createdAt, date
- **Cursor Pagination**: More efficient than offset-based pagination
- **Connection Pooling**: Prisma handles connection pooling automatically
- **API Response Caching**: Axios interceptors for token management
- **Lazy Loading**: Transactions loaded on demand with "Load More"

## 🚀 Deployment

### Backend (Railway/Render/Fly.io)

1. Create a PostgreSQL database
2. Set environment variables
3. Deploy the backend directory
4. Run `npx prisma db push` on first deploy

### Frontend (Vercel)

1. Connect GitHub repository
2. Set environment variables
3. Deploy automatically on push to main branch

## 📝 AI Tools Used

This project was built with the assistance of AI tools for:
- Code generation and boilerplate setup
- TypeScript type definitions
- Test case writing
- Documentation structure
- Best practices recommendations

All code has been reviewed, tested, and understood by the developer.

## 🤝 Contributing

This is an internship assignment project. For questions or feedback, please contact careers@investvessify.com

## 📄 License

ISC

---

Built with ❤️ for Vessify Internship Assignment 2026
