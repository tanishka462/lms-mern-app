# LMS Project - Learning Management System

## Tech Stack
- Frontend: ReactJS
- Backend: NodeJS + ExpressJS
- Database: MySQL

## Setup Instructions

### 1. Database Setup
- Open MySQL and run: `backend/config/db.sql`

### 2. Backend Setup
```bash
cd backend
npm install
# Edit .env file with your DB credentials
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```

## Default URLs
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Features
- User Management (Admin, Instructor, Student roles)
- Course Management (Create, Browse, Enroll)
- Payment Management (Stripe integration)
- Coupon Management (Percentage & Fixed discounts)
