# StudyFlow

A calm, student-focused task manager built with **React + Vite**, **Express 5**, and **MySQL**.

## Project Structure

```text
StudyFlow/
├── frontend/                  # React + Vite web application
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/        # Header, Sidebar, ProtectedRoute, TaskModal, ConfirmModal
│   │   ├── context/           # Auth, Notifications, and Toast contexts
│   │   ├── layouts/           # DashboardLayout shell
│   │   ├── pages/             # Dashboard, Tasks, Calendar, Notifications, Settings, Auth, 404
│   │   ├── services/          # Axios API client and endpoint helpers
│   │   ├── styles/            # Page and layout stylesheets
│   │   ├── utils/             # Constants and date formatting helpers
│   │   ├── App.jsx            # Route definitions
│   │   ├── index.css          # Design system tokens and global styles
│   │   └── main.jsx           # Application entry point
│   ├── .env.example
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── backend/                   # Express 5 + MySQL API server
    ├── middleware/            # JWT auth, validation, error handler
    ├── routes/                # auth, tasks, and notifications routes
    ├── .env.example
    ├── db.js                  # MySQL connection pool
    ├── initDatabase.js        # Automatic table and column setup
    ├── package.json
    ├── reminderScheduler.js   # Periodic reminder notification generator
    └── server.js              # Express server entry point
```

## Features

- **Authentication** — Register, sign in with JWT, persistent session check (`/auth/me`), and automatic redirect on token expiry.
- **Dashboard** — Task statistics, overall completion progress, upcoming deadlines, unread reminders, and category breakdown.
- **Task Management** — Create, edit, delete, search, filter (status, priority, category), sort by deadline, paginate, and auto-schedule recurring tasks (`daily`, `weekly`, `monthly`).
- **Calendar** — Monthly deadline view with day agenda panel and unscheduled tasks section.
- **Notifications** — Live unread badge, mark single/all as read, delete, and jump directly to related tasks.
- **Settings** — Account profile overview and backend connectivity status check.

## Getting Started

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env   # Fill in your MySQL credentials and JWT_SECRET
npm run dev            # Runs on http://localhost:3000
```

Tables (`users`, `tasks`, `notifications`) are created automatically on startup by `initDatabase.js`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env   # Default: VITE_API_URL=http://localhost:3000
npm run dev            # Runs Vite dev server
```

## Available Scripts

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
```
