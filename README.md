# PulseCheck — Real-Time API & Website Uptime Monitor

A full-stack **MERN** uptime monitoring dashboard with a custom **Liquid Glass UI**, automated 60-second health checks, latency tracking, and instant downtime email alerts.

## Features
- **Automated Monitoring:** Pings configured APIs and websites every 60 seconds in the background.
- **Instant Email Alerts:** Sends automated alerts via `nodemailer` when a service transitions from `UP` to `DOWN` (with duplicate-spam protection).
- **Real-Time Metrics:** Displays operational status, HTTP status codes, latency, and recent check history bars.
- **Secure Error Handling:** Centralized Express error handler with sanitized client-side error messages and no sensitive data leakage.
- **Liquid Glass UI:** Custom frosted glassmorphism interface with responsive design and status filters (`ALL`, `UP`, `DOWN`).

## Tech Stack
- **Frontend:** React (Vite), Axios, Lucide React, Custom CSS
- **Backend:** Node.js, Express, Mongoose, Nodemailer
- **Database:** MongoDB Atlas

## Application Architecture
```text
pulsecheck-mern/
├── client/                  # React (Vite) Frontend - Liquid Glass UI
│   └── src/
│       ├── components/      # AddMonitorForm, MonitorCard
│       ├── services/        # api.js (Axios client)
│       ├── App.jsx          # State, filters & polling dashboard
│       └── index.css        # Custom Liquid Glass styling
└── server/                  # Node.js + Express Backend
    ├── config/              # db.js (MongoDB Atlas connection)
    ├── controllers/         # monitorController.js (CRUD, ping & alert logic)
    ├── middleware/          # errorHandler.js (centralized error handling)
    ├── models/              # Monitor.js (Mongoose schema)
    ├── routes/              # monitorRoutes.js (REST API routes)
    ├── utils/               # mailer.js (Nodemailer email alerts)
    └── server.js            # Express app & 60s background scheduler
