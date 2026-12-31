# StudyFlow

A calm, student-focused task manager and study hub built with **React + Vite**, **Express 5**, and **MySQL**.

## Project Structure

```text
StudyFlow/
├── frontend/                  # React + Vite web application
│   ├── public/
│   │   ├── _redirects         # Netlify SPA routing fallback
│   │   ├── favicon.svg
│   │   └── hero-student.jpg
│   ├── src/
│   │   ├── components/        # Avatar, FocusTimer, Header, Sidebar, ProtectedRoute, TaskModal, ConfirmModal
│   │   ├── context/           # Auth, Notifications, and Toast contexts
│   │   ├── layouts/           # DashboardLayout shell
│   │   ├── pages/             # Landing, Dashboard, Tasks, Calendar, Notifications, Settings, Login, Register, 404
│   │   ├── services/          # Axios API client and endpoint helpers
│   │   ├── styles/            # Page and layout stylesheets
│   │   ├── utils/             # Constants, date, image compression, and task payload helpers
│   │   ├── App.jsx            # Route definitions with lazy code-splitting
│   │   ├── index.css          # Design system tokens and global styles
│   │   └── main.jsx           # Application entry point
│   ├── .env.example
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── vercel.json            # Vercel SPA routing rewrites
│   └── vite.config.js
└── backend/                   # Express 5 + MySQL API server
    ├── middleware/            # JWT auth, rate limiter, task validator, error handler
    ├── routes/                # auth, tasks, notifications, and focus routes
    ├── tests/                 # Automated Node unit tests (`npm test`)
    ├── .env.example
    ├── db.js                  # MySQL connection pool (UTC)
    ├── initDatabase.js        # Automatic table and column setup
    ├── package.json
    ├── reminderScheduler.js   # Periodic reminder notification generator
    └── server.js              # Express server entry point
```

## Features

- **Landing Page** — Clean full-bleed hero introducing StudyFlow to first-time visitors.
- **Authentication & Account Security** — Register, sign in with JWT (configurable `JWT_EXPIRES_IN`, default `7d`), persistent session check (`/auth/me`), optional profile picture upload/removal, inline display name editing, change password (`PATCH /auth/password`), transactional account deletion (`DELETE /auth/me`), and auth rate limiting.
- **Dashboard Hub** — Greeting banner with daily quote, live circular completion ring, quick-launch cards (**My Tasks**, **Study Calendar**, **Notifications**), and quick task creation.
- **Fullscreen Focus Studio** — Distraction-free Pomodoro timer (`25m / 5m / 15m`), optional task pairing, database-synced session tracking (`/focus/sessions`), and gentle Web Audio chime.
- **Task Management** — Create, edit, delete, search, filter (status, priority, category), sort by deadline, paginate, dynamic non-zero stat cards, recurring auto-scheduling (`daily`, `weekly`, `monthly`), and optional in-app reminders.
- **Study Calendar** — Monthly deadline view with day agenda panel and unscheduled tasks list.
- **Notifications** — Live unread badge, All/Unread tabs, mark single/all as read, delete, and jump directly to the related task.
- **Security** — Restricted CORS via `CORS_ORIGIN`, security headers (`nosniff`, `DENY`, `no-referrer`), parameterized SQL queries, bcrypt password hashing, JWT middleware, and rate limiting on auth endpoints.

## Local Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env   # Set MySQL credentials, JWT_SECRET, and CORS_ORIGIN
npm run dev            # Runs on http://localhost:3000
```

Tables (`users`, `tasks`, `notifications`) and required columns are created automatically on startup by `initDatabase.js`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env   # Default: VITE_API_URL=http://localhost:3000
npm run dev            # Runs on http://localhost:5173
```

## Deployment Checklist

1. **Database (MySQL):** Provision a managed MySQL 8 instance (e.g. Aiven or Railway) and create your database (`studyflow_db`).
2. **Backend (Render / Railway):**
   - Root directory: `backend`
   - Start command: `npm start`
   - Env vars: `PORT`, `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET` (long random string), `CORS_ORIGIN` (your deployed frontend URL, e.g. `https://studyflow.vercel.app`)
3. **Frontend (Vercel / Netlify):**
   - Root directory: `frontend`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Env var: `VITE_API_URL` (your deployed backend URL)
   - SPA fallback configs are already included (`vercel.json` and `public/_redirects`).

## Scripts

**Frontend (`frontend/`)**
```bash
npm run dev       # Start Vite dev server
npm run build     # Build for production
npm run lint      # Run ESLint
npm run preview   # Preview production build
```

**Backend (`backend/`)**
```bash
npm run dev       # Start server with nodemon
npm start         # Start server with node
npm test          # Run automated unit tests
```
