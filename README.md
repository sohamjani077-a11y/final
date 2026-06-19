# Visitor Pass Management System

A MERN stack visitor management system for organizations that need digital pre-registration, QR-based passes, secure check-in/check-out, and audit-friendly reporting.

## Features

- JWT authentication with role-based access control
- Roles for admin, security/frontdesk, employee/host, and visitor
- Visitor registration with optional photo upload
- Public pre-registration and host-led appointment requests
- QR pass issuance with generated PDF badge
- Check-in and check-out logging from scanned QR payloads
- Email/SMS notification hooks with console fallback when providers are not configured
- Dashboard summaries, recent activity, and CSV export

## Project Structure

- `server/` - Express API, MongoDB models, notifications, and seed script
- `client/` - React dashboard, forms, QR scanner, and reports UI

## Prerequisites

- Node.js 18+
- MongoDB running locally, a MongoDB Atlas connection string, or no database at all for the built-in mock demo mode

## Setup

1. Copy the environment examples and fill in your values.

```bash
# server
copy server\.env.example server\.env

# optional client env example if you want to override the API base
copy client\.env.example client\.env
```

2. Install dependencies from the repo root.

```bash
npm install
```

3. Start MongoDB if you have one, then seed the database. If you do not have MongoDB installed, the app will fall back to an in-memory demo database automatically.

```bash
npm run seed
```

4. Start the app.

```bash
npm run dev
```

- Backend API: `http://localhost:5000`
- Frontend UI: `http://localhost:5173`

## Demo Accounts

These accounts are created by the seed script:

- `admin@acme.com` / `Password123!`
- `security@acme.com` / `Password123!`
- `employee@acme.com` / `Password123!`
- `jordan@example.com` / `Password123!`

## Environment Variables

### `server/.env`

- `PORT` - API port, default `5000`
- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - signing secret for JWT tokens
- `CLIENT_URL` - frontend origin for CORS
- `SMTP_*` - optional mail settings for real email delivery
- `TWILIO_*` - optional SMS settings for real SMS delivery

### `client/.env`

- `VITE_API_BASE` - API base path, default `/api`

## API Overview

- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/auth/me`
- `POST /api/visitors`
- `GET /api/visitors`
- `POST /api/appointments/public-request`
- `GET /api/appointments`
- `PATCH /api/appointments/:id/status`
- `POST /api/passes/issue`
- `POST /api/passes/scan`
- `GET /api/passes`
- `GET /api/reports/summary`
- `GET /api/reports/export.csv`

## Notes

- When SMTP or Twilio settings are not present, notifications are written to the server console so the flow still works during development.
- Generated visitor photos and PDF badges are served from the `/uploads` route.
- The QR scanner page accepts both live camera scans and pasted QR payloads for demo purposes.

## Screenshots / Demo Video

Add your screenshots under a `docs/` folder or link your demo video in this section before submission.
