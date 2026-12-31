const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const express = require("express");
const pool = require("../db");
const authenticateToken = require("../middleware/authenticateToken");
const createRateLimiter = require("../middleware/rateLimit");

const router = express.Router();

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: "Too many authentication attempts. Please wait a few minutes and try again.",
});

// REGISTER
router.post("/register", authLimiter, (req, res) => {
  const { name, email, password } = req.body;

  // Validate input types
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return res.status(400).json({
      message: "Name, email and password are required.",
    });
  }

  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedName) {
    return res.status(400).json({
      message: "Name cannot be empty.",
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({
      message: "Please enter a valid email address.",
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: "Password must contain at least 8 characters.",
    });
  }

  // Check if email already exists
  const checkSql = "SELECT id FROM users WHERE email = ?";

  pool.query(checkSql, [normalizedEmail], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({
        message: "Database error.",
      });
    }

    if (results.length > 0) {
      return res.status(409).json({
        message: "Email is already registered.",
      });
    }

    // Hash password
    bcrypt.hash(password, 10, (hashError, hashedPassword) => {
      if (hashError) {
        console.error(hashError);
        return res.status(500).json({
          message: "Could not secure the password.",
        });
      }

      const insertSql = `
                INSERT INTO users (name, email, password)
                VALUES (?, ?, ?)
            `;

      pool.query(
        insertSql,
        [normalizedName, normalizedEmail, hashedPassword],
        (insertError, result) => {
          if (insertError) {
            console.error(insertError);

            if (insertError.code === "ER_DUP_ENTRY") {
              return res.status(409).json({
                message: "Email is already registered.",
              });
            }

            return res.status(500).json({
              message: "Could not create the account.",
            });
          }

          return res.status(201).json({
            message: "Account created successfully.",
            user: {
              id: result.insertId,
              name: normalizedName,
              email: normalizedEmail,
            },
          });
        },
      );
    });
  });
});

// LOGIN
router.post("/login", authLimiter, (req, res) => {
  const { email, password } = req.body;

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return res.status(400).json({
      message: "Email and password are required.",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  const sql = `
        SELECT id, name, email, password, avatar_url
        FROM users
        WHERE email = ?
    `;

  pool.query(sql, [normalizedEmail], (error, results) => {
    if (error) {
      console.error(error);
      return res.status(500).json({
        message: "Database error.",
      });
    }

    if (results.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const user = results[0];

    bcrypt.compare(password, user.password, (compareError, isMatch) => {
      if (compareError) {
        console.error(compareError);
        return res.status(500).json({
          message: "Could not verify password.",
        });
      }

      if (!isMatch) {
        return res.status(401).json({
          message: "Invalid email or password.",
        });
      }

      if (!process.env.JWT_SECRET) {
        return res.status(500).json({
          message: "Authentication is not configured.",
        });
      }

      const expiresIn = process.env.JWT_EXPIRES_IN || "7d";
      const token = jwt.sign(
        {
          id: user.id,
          email: user.email,
        },
        process.env.JWT_SECRET,
        { expiresIn },
      );

      return res.status(200).json({
        message: "Login successful.",
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          avatar_url: user.avatar_url || null,
        },
      });
    });
  });
});

// GET CURRENT LOGGED-IN USER
router.get("/me", authenticateToken, (req, res) => {
  const sql = `
        SELECT id, name, email, avatar_url, created_at
        FROM users
        WHERE id = ?
    `;

  pool.query(sql, [req.user.id], (error, results) => {
    if (error) {
      console.error(error);
      return res.status(500).json({
        message: "Database error.",
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    return res.status(200).json({
      user: results[0],
    });
  });
});

// UPDATE PROFILE (OPTIONAL NAME / PROFILE PICTURE)
const ALLOWED_AVATAR_REGEX = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/;
const MAX_AVATAR_BYTES = 512 * 1024; // 512 KB base64 payload limit

router.patch("/profile", authenticateToken, (req, res) => {
  const { name, avatar_url } = req.body;

  if (name === undefined && avatar_url === undefined) {
    return res.status(400).json({
      message: "Provide a name or profile picture to update.",
    });
  }

  const updates = [];
  const values = [];

  if (name !== undefined) {
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Name cannot be empty.",
      });
    }
    if (name.trim().length > 100) {
      return res.status(400).json({
        message: "Name cannot exceed 100 characters.",
      });
    }
    updates.push("name = ?");
    values.push(name.trim());
  }

  if (avatar_url !== undefined) {
    if (avatar_url === null || avatar_url === "") {
      updates.push("avatar_url = NULL");
    } else if (
      typeof avatar_url !== "string" ||
      !ALLOWED_AVATAR_REGEX.test(avatar_url)
    ) {
      return res.status(400).json({
        message: "Profile picture must be a valid PNG, JPEG, WebP, or GIF image.",
      });
    } else if (avatar_url.length > MAX_AVATAR_BYTES) {
      return res.status(400).json({
        message: "Profile picture is too large. Please choose a smaller image.",
      });
    } else {
      updates.push("avatar_url = ?");
      values.push(avatar_url);
    }
  }

  const updateSql = `
        UPDATE users
        SET ${updates.join(", ")}
        WHERE id = ?
    `;

  pool.query(updateSql, [...values, req.user.id], (updateError) => {
    if (updateError) {
      console.error(updateError);
      return res.status(500).json({
        message: "Could not update profile.",
      });
    }

    const fetchSql = `
          SELECT id, name, email, avatar_url, created_at
          FROM users
          WHERE id = ?
      `;

    pool.query(fetchSql, [req.user.id], (fetchError, results) => {
      if (fetchError) {
        console.error(fetchError);
        return res.status(500).json({
          message: "Database error.",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: "User not found.",
        });
      }

      return res.status(200).json({
        message: "Profile updated successfully.",
        user: results[0],
      });
    });
  });
});

// CHANGE PASSWORD
router.patch("/password", authLimiter, authenticateToken, (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (
    typeof currentPassword !== "string" ||
    typeof newPassword !== "string" ||
    !currentPassword ||
    !newPassword
  ) {
    return res.status(400).json({
      message: "Current password and new password are required.",
    });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({
      message: "New password must contain at least 8 characters.",
    });
  }

  if (currentPassword === newPassword) {
    return res.status(400).json({
      message: "New password must be different from your current password.",
    });
  }

  const findSql = "SELECT password FROM users WHERE id = ?";

  pool.query(findSql, [req.user.id], (error, results) => {
    if (error) {
      console.error(error);
      return res.status(500).json({
        message: "Database error.",
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    bcrypt.compare(currentPassword, results[0].password, (compareError, isMatch) => {
      if (compareError) {
        console.error(compareError);
        return res.status(500).json({
          message: "Could not verify current password.",
        });
      }

      if (!isMatch) {
        return res.status(401).json({
          message: "Current password is incorrect.",
        });
      }

      bcrypt.hash(newPassword, 10, (hashError, hashedPassword) => {
        if (hashError) {
          console.error(hashError);
          return res.status(500).json({
            message: "Could not secure the new password.",
          });
        }

        const updateSql = "UPDATE users SET password = ? WHERE id = ?";

        pool.query(updateSql, [hashedPassword, req.user.id], (updateError) => {
          if (updateError) {
            console.error(updateError);
            return res.status(500).json({
              message: "Could not update password.",
            });
          }

          return res.status(200).json({
            message: "Password updated successfully.",
          });
        });
      });
    });
  });
});

// DELETE ACCOUNT (REQUIRES CURRENT PASSWORD)
router.delete("/me", authLimiter, authenticateToken, (req, res) => {
  const { password } = req.body || {};

  if (typeof password !== "string" || !password) {
    return res.status(400).json({
      message: "Please enter your password to delete your account.",
    });
  }

  pool.query(
    "SELECT password FROM users WHERE id = ?",
    [req.user.id],
    (findError, results) => {
      if (findError) {
        console.error(findError);
        return res.status(500).json({ message: "Database error." });
      }

      if (results.length === 0) {
        return res.status(404).json({ message: "User not found." });
      }

      bcrypt.compare(password, results[0].password, (compareError, isMatch) => {
        if (compareError) {
          console.error(compareError);
          return res.status(500).json({ message: "Could not verify password." });
        }

        if (!isMatch) {
          return res.status(401).json({ message: "Incorrect password." });
        }

        pool.getConnection((connError, connection) => {
          if (connError) {
            console.error(connError);
            return res.status(500).json({ message: "Database error." });
          }

          connection.beginTransaction((txError) => {
            if (txError) {
              connection.release();
              console.error(txError);
              return res.status(500).json({ message: "Database error." });
            }

            const rollback = (err) =>
              connection.rollback(() => {
                connection.release();
                console.error(err);
                res.status(500).json({ message: "Could not delete account." });
              });

            connection.query(
              "DELETE FROM focus_sessions WHERE user_id = ?",
              [req.user.id],
              (err1) => {
                if (err1) return rollback(err1);

                connection.query(
                  "DELETE FROM notifications WHERE user_id = ?",
                  [req.user.id],
                  (err2) => {
                    if (err2) return rollback(err2);

                    connection.query(
                      "DELETE FROM tasks WHERE user_id = ?",
                      [req.user.id],
                      (err3) => {
                        if (err3) return rollback(err3);

                        connection.query(
                          "DELETE FROM users WHERE id = ?",
                          [req.user.id],
                          (err4) => {
                            if (err4) return rollback(err4);

                            connection.commit((commitError) => {
                              if (commitError) return rollback(commitError);
                              connection.release();
                              return res.status(200).json({
                                message: "Account deleted successfully.",
                              });
                            });
                          },
                        );
                      },
                    );
                  },
                );
              },
            );
          });
        });
      });
    },
  );
});

module.exports = router;
