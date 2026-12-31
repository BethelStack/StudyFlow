const express = require("express");
const router = express.Router();
const pool = require("../db");
const authenticateToken = require("../middleware/authenticateToken");

const ALLOWED_MODES = new Set(["focus", "short", "long"]);

// GET FOCUS SESSIONS SUMMARY
router.get("/sessions/summary", authenticateToken, (req, res, next) => {
  const sql = `
        SELECT
            SUM(
                CASE
                    WHEN mode = 'focus' AND DATE(completed_at) = UTC_DATE()
                    THEN 1
                    ELSE 0
                END
            ) AS todayCount,
            SUM(
                CASE
                    WHEN mode = 'focus' AND DATE(completed_at) = UTC_DATE()
                    THEN duration_minutes
                    ELSE 0
                END
            ) AS todayMinutes,
            SUM(CASE WHEN mode = 'focus' THEN 1 ELSE 0 END) AS totalCount,
            SUM(CASE WHEN mode = 'focus' THEN duration_minutes ELSE 0 END) AS totalMinutes
        FROM focus_sessions
        WHERE user_id = ?
    `;

  pool.query(sql, [req.user.id], (err, results) => {
    if (err) {
      return next(err);
    }

    const row = results[0] || {};
    res.status(200).json({
      todayCount: Number(row.todayCount || 0),
      todayMinutes: Number(row.todayMinutes || 0),
      totalCount: Number(row.totalCount || 0),
      totalMinutes: Number(row.totalMinutes || 0),
    });
  });
});

// RECORD A COMPLETED FOCUS SESSION
router.post("/sessions", authenticateToken, (req, res, next) => {
  const { task_id = null, mode = "focus", duration_minutes } = req.body;

  if (!ALLOWED_MODES.has(mode)) {
    return res.status(400).json({
      message: "Mode must be focus, short, or long.",
    });
  }

  const duration = Number(duration_minutes);
  if (!Number.isInteger(duration) || duration < 1 || duration > 180) {
    return res.status(400).json({
      message: "Duration must be an integer between 1 and 180 minutes.",
    });
  }

  const insertSession = (verifiedTaskId) => {
    const sql = `
          INSERT INTO focus_sessions (user_id, task_id, mode, duration_minutes)
          VALUES (?, ?, ?, ?)
      `;

    pool.query(
      sql,
      [req.user.id, verifiedTaskId, mode, duration],
      (err, result) => {
        if (err) {
          return next(err);
        }

        res.status(201).json({
          message: "Focus session saved.",
          id: result.insertId,
        });
      },
    );
  };

  if (task_id === null || task_id === undefined || task_id === "") {
    return insertSession(null);
  }

  const numericTaskId = Number(task_id);
  if (!Number.isInteger(numericTaskId) || numericTaskId < 1) {
    return res.status(400).json({
      message: "Invalid task ID.",
    });
  }

  pool.query(
    "SELECT id FROM tasks WHERE id = ? AND user_id = ?",
    [numericTaskId, req.user.id],
    (err, results) => {
      if (err) {
        return next(err);
      }
      if (results.length === 0) {
        return res.status(404).json({
          message: "Task not found.",
        });
      }
      insertSession(numericTaskId);
    },
  );
});

module.exports = router;
