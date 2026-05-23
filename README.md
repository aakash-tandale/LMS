# LoanOS - Loan Management System

Production-quality MERN + Next.js implementation for the LMS take-home assignment.

## What Is Implemented

- Borrower signup/login with bcrypt password hashing and JWT authentication.
- Borrower multi-step loan application: personal details, server-side BRE, salary-slip upload, loan configuration, live simple-interest calculation, and submit.
- Business Rule Engine rejects applicants outside age 23-50, salary below INR 25,000, invalid PAN format, or unemployed status.
- Operations dashboard with Admin, Sales, Sanction, Disbursement, and Collection workspaces.
- Backend and frontend RBAC. Unauthorized API access returns `401` or `403`.
- Loan transitions: `applied -> sanctioned/rejected -> disbursed -> closed`.
- Payment collection with unique UTR validation, amount validation, outstanding balance tracking, and auto-close on full repayment.
- Seed script with one known credential per role.

## Tech Stack

Frontend: Next.js App Router, TypeScript, Tailwind CSS, React Hook Form, Zod, Axios, Zustand.

Backend: Node.js, Express.js, TypeScript, MongoDB, Mongoose, JWT, bcrypt, multer.

## Setup

```bash
npm install
cp .env.example .env
npm run seed
npm run dev
```

The app runs at:

- Web: `http://localhost:3000`
- API: `http://localhost:4000`

Make sure MongoDB is running locally or update `MONGODB_URI` in `.env`.

## Demo Credentials

Password for all seeded users: `Password@123`

| Role | Email |
| --- | --- |
| Admin | `admin@lms.test` |
| Sales | `sales@lms.test` |
| Sanction | `sanction@lms.test` |
| Disbursement | `disbursement@lms.test` |
| Collection | `collection@lms.test` |
| Borrower | `borrower@lms.test` |

## Verification

```bash
npm run typecheck
npm run build
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [API Contract](docs/API.md)
- [Demo Walkthrough](docs/DEMO_WALKTHROUGH.md)
