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


```

## Local Setup

### 1. Backend (`server/`)
```bash
cd server
npm install
```
Create a `.env` file inside `server/`:
```env
MONGO_URI=your_mongodb_atlas_connection_string
PORT=5000
EMAIL_USER=your_gmail_address
EMAIL_PASS=your_gmail_app_password
```
Start the backend:
```bash
npm run dev
```

### 2. Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## Screenshots
![PulseCheck Dashboard](./screenshots/dashboard.png)

## AI Development Experience (Code0)
During development, I used the **Code0 VS Code Extension** to understand the codebase, review error handling, and verify full-stack flows. Below are the specific tasks completed with Code0 assistance:

1. **Backend Error Handling & Security Review**
   - **What Code0 helped with:** Reviewed `server/middleware/errorHandler.js` and controller try/catch blocks to ensure sanitized error messages and no sensitive stack traces leak to the client.
   - **Independently verified:** Triggered invalid URLs and `403` responses locally to confirm clean JSON error responses.
   - **Outcome:** Centralized, production-safe error handling across all API routes.

2. **Client-Side API Integration Audit (`client/src/services/api.js`)**
   - **What Code0 helped with:** Checked Axios request/response flows between the React dashboard and Express backend.
   - **Independently verified:** Tested adding, pinging, filtering, and deleting monitors on `http://localhost:5173`.
   - **Outcome:** Smooth UI state updates and proper error display without crashing the dashboard.

3. **`UP -> DOWN` Transition & Alert Logic Verification**
   - **What Code0 helped with:** Traced the status-change flow between `monitorController.js` and `mailer.js` to prevent duplicate spam emails.
   - **Independently verified:** Confirmed that `google` (`200 OK`) stayed `UP`, while `github` (`HTTP 403 rate limit exceeded`) was accurately flagged `DOWN`, and emails only trigger on an `UP -> DOWN` state transition.
   - **Outcome:** Reliable downtime alerting with zero duplicate-notification spam.

## Known Limitations
- Unauthenticated pings to rate-limited APIs (like GitHub's 60 req/hr limit) can temporarily trigger `HTTP 403` status codes.
- Background monitoring runs in-process every 60 seconds using `setInterval`, so alerts only fire while the server process is running.
