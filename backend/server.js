const express = require("express");
const cors = require("cors");
require("dotenv").config();

const initializeDatabase = require("./initDatabase");
const startReminderScheduler = require("./reminderScheduler");
const pool = require("./db");
const app = express();

// Trust first reverse proxy (Render, Railway, etc.) so rate limiting sees real client IPs
app.set("trust proxy", 1);

const taskRoutes = require("./routes/tasks");
const authRoutes = require("./routes/auth");
const notificationRoutes = require("./routes/notifications");
const focusRoutes = require("./routes/focus");
const errorHandler = require("./middleware/errorHandler");

app.disable("x-powered-by");

// Basic security headers
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});

// Configure allowed CORS origins from CORS_ORIGIN env (comma-separated)
const defaultOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:4173",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:4173",
];
const envOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowedOrigins = new Set(
  envOrigins.length > 0 ? envOrigins : defaultOrigins,
);

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (curl, server-to-server, mobile)
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: false,
  }),
);

app.use(express.json({ limit: "1mb" }));

// Routes
app.use("/tasks", taskRoutes);
app.use("/auth", authRoutes);
app.use("/notifications", notificationRoutes);
app.use("/focus", focusRoutes);

// Home route
app.get("/", (req, res) => {
  res.status(200).send("Welcome to StudyFlow.");
});

app.get("/api", (req, res) => {
  res.status(200).json({ status: "ok", message: "StudyFlow server is working." });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found.",
  });
});

// Error handler
app.use(errorHandler);

// Initialize database before starting server
const PORT = process.env.PORT || 3000;

initializeDatabase()
  .then(() => {
    const schedulerInterval = startReminderScheduler();

    const server = app.listen(PORT, () => {
      console.log(`StudyFlow server running on port ${PORT}`);
    });

    const shutdown = (signal) => {
      console.log(`${signal} received — shutting down gracefully.`);
      if (schedulerInterval) clearInterval(schedulerInterval);
      server.close(() => {
        pool.end(() => process.exit(0));
      });
      setTimeout(() => process.exit(1), 5000).unref();
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  })
  .catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
  });
