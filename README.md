# MediLink – Doctor Appointment & Health Record System

A full-stack healthcare SaaS platform built with React.js, Node.js, Express, PostgreSQL (NeonDB), and Prisma ORM.

![MediLink](https://img.shields.io/badge/MediLink-Healthcare%20Platform-0d9488?style=for-the-badge)

## 🏗️ Tech Stack

### Frontend
- React.js 18 + Vite + TypeScript
- Tailwind CSS + ShadCN UI components
- React Router DOM v6
- TanStack Query (React Query)
- React Hook Form + Zod validation
- Recharts (analytics charts)
- Framer Motion (animations)
- Lucide React Icons
- Sonner (toast notifications)

### Backend
- Node.js + Express.js
- Prisma ORM
- JWT Authentication (access + refresh tokens)
- bcrypt password hashing
- Role-Based Access Control (RBAC)
- Helmet, CORS, Rate Limiting

### Database
- NeonDB (PostgreSQL)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- NeonDB account (or any PostgreSQL database)

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment

```bash
# Backend - copy and edit .env
cp backend/.env.example backend/.env
# Update DATABASE_URL with your NeonDB connection string
# Update JWT secrets for production
```

### 3. Database Setup

```bash
cd backend
npx prisma db push      # Push schema to database
npx prisma generate     # Generate Prisma client
npm run db:seed          # Seed demo data
```

### 4. Run Development Servers

```bash
# Terminal 1 - Backend (port 5000)
cd backend && npm run dev

# Terminal 2 - Frontend (port 5173)
cd frontend && npm run dev
```

### 5. Open Application
Navigate to `http://localhost:5173`

## 👤 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@medilink.com | Admin@123 |
| Doctor | dr.sarah@medilink.com | Doctor@123 |
| Patient | john@example.com | Patient@123 |

## 📁 Project Structure

```
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma     # Database schema
│   │   └── seed.js           # Seed data
│   ├── src/
│   │   ├── config/db.js      # Prisma client
│   │   ├── middleware/        # Auth, error handling
│   │   ├── routes/            # API routes
│   │   ├── utils/             # Helpers
│   │   ├── validators/        # Input validation
│   │   └── app.js             # Express server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/        # UI + shared components
│   │   ├── context/           # Auth context
│   │   ├── hooks/             # TanStack Query hooks
│   │   ├── layouts/           # Page layouts
│   │   ├── lib/               # Axios, utilities
│   │   ├── pages/             # All page components
│   │   ├── routes/            # Protected routes
│   │   ├── types/             # TypeScript types
│   │   ├── App.tsx            # Root router
│   │   └── main.tsx           # Entry point
│   └── package.json
└── README.md
```

## 🔑 Features

### Patient Portal
- ✅ Register & login
- ✅ Search & book appointments
- ✅ View appointment history
- ✅ Access prescriptions
- ✅ View medical records
- ✅ Real-time notifications
- ✅ Profile management

### Doctor Portal
- ✅ Manage weekly schedule
- ✅ Accept/reject appointments
- ✅ Complete appointments
- ✅ View patient list
- ✅ Create prescriptions
- ✅ Revenue analytics

### Admin Panel
- ✅ User management (activate/deactivate)
- ✅ Doctor approval queue
- ✅ Department management
- ✅ Platform analytics & charts
- ✅ Audit logs

### Security
- ✅ JWT access + refresh tokens
- ✅ Role-based access control
- ✅ Password hashing (bcrypt)
- ✅ Rate limiting
- ✅ Helmet security headers
- ✅ CORS configuration
- ✅ Input validation

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| POST | /api/auth/refresh | Refresh token |
| POST | /api/auth/logout | Logout |
| GET | /api/auth/me | Get current user |
| PUT | /api/auth/profile | Update profile |
| POST | /api/auth/forgot-password | Forgot password |
| POST | /api/auth/reset-password | Reset password |
| GET | /api/appointments | List appointments |
| POST | /api/appointments | Book appointment |
| PATCH | /api/appointments/:id | Update status |
| DELETE | /api/appointments/:id | Delete appointment |
| GET | /api/doctors | List doctors |
| GET | /api/doctors/:id | Doctor detail |
| POST | /api/doctors/schedule | Manage schedule |
| GET | /api/medical-records | List records |
| POST | /api/medical-records | Create record |
| GET | /api/dashboard/stats | Dashboard stats |
| GET | /api/admin/users | Admin user list |
| PATCH | /api/admin/doctors/:id/approve | Approve doctor |

## 🚢 Deployment

### Frontend → Vercel
```bash
cd frontend && npm run build
# Deploy dist/ folder to Vercel
```

### Backend → Render/Railway
- Set environment variables
- Build command: `npm install`
- Start command: `npm start`

### Database → NeonDB
- Create a new project on neon.tech
- Copy the connection string to `DATABASE_URL`

## 📄 License

MIT License
