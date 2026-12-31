const pool = require("./db");

const db = pool.promise();

async function columnExists(table, column) {
  const sql = `
        SELECT COLUMN_NAME
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = ?
        AND COLUMN_NAME = ?
    `;

  const [results] = await db.query(sql, [table, column]);
  return results.length > 0;
}

async function addColumn(table, column, definition) {
  const exists = await columnExists(table, column);

  if (!exists) {
    await db.query(`
            ALTER TABLE ${table}
            ADD COLUMN ${column} ${definition}
        `);

    console.log(`${table}.${column} added.`);
  }
}

async function indexExists(table, indexName) {
  const sql = `
        SELECT INDEX_NAME
        FROM INFORMATION_SCHEMA.STATISTICS
        WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = ?
        AND INDEX_NAME = ?
    `;

  const [results] = await db.query(sql, [table, indexName]);
  return results.length > 0;
}

async function addIndexIfMissing(table, indexName, columnsSql) {
  const exists = await indexExists(table, indexName);

  if (!exists) {
    await db.query(`
            CREATE INDEX ${indexName}
            ON ${table} (${columnsSql})
        `);

    console.log(`Index ${indexName} created on ${table}.`);
  }
}

async function initializeDatabase() {
  try {
    // 1. Create users table
    await db.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(255) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL,
                avatar_url MEDIUMTEXT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

    await addColumn("users", "avatar_url", "MEDIUMTEXT NULL");

    // 2. Create tasks table
    await db.query(`
            CREATE TABLE IF NOT EXISTS tasks (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(200) NOT NULL,
                description TEXT,
                category VARCHAR(200),
                priority VARCHAR(200),
                status VARCHAR(200) DEFAULT 'pending',
                due_date DATE,
                user_id INT NULL,
                reminder_at DATETIME NULL,
                reminder_sent BOOLEAN NOT NULL DEFAULT FALSE,
                is_recurring BOOLEAN NOT NULL DEFAULT FALSE,
                recurrence_interval ENUM('daily','weekly','monthly') NULL,
                recurring_task_id INT NULL,
                occurrence_date DATE NULL,
                next_occurrence_generated BOOLEAN NOT NULL DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

    // 3. Add missing columns to existing tasks tables
    const taskColumns = [
      ["user_id", "INT NULL"],
      ["reminder_at", "DATETIME NULL"],
      ["reminder_sent", "BOOLEAN NOT NULL DEFAULT FALSE"],
      ["is_recurring", "BOOLEAN NOT NULL DEFAULT FALSE"],
      ["recurrence_interval", "ENUM('daily','weekly','monthly') NULL"],
      ["recurring_task_id", "INT NULL"],
      ["occurrence_date", "DATE NULL"],
      ["next_occurrence_generated", "BOOLEAN NOT NULL DEFAULT FALSE"],
    ];

    for (const [column, definition] of taskColumns) {
      await addColumn("tasks", column, definition);
    }

    // 4. Create notifications table
    await db.query(`
            CREATE TABLE IF NOT EXISTS notifications (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                task_id INT NULL,
                message VARCHAR(255) NOT NULL,
                is_read BOOLEAN NOT NULL DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

    // 5. Create focus_sessions table
    await db.query(`
            CREATE TABLE IF NOT EXISTS focus_sessions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                task_id INT NULL,
                mode ENUM('focus','short','long') NOT NULL DEFAULT 'focus',
                duration_minutes INT NOT NULL,
                completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

    // 6. Ensure performance indexes exist
    await addIndexIfMissing("tasks", "idx_tasks_user_status_due", "user_id, status, due_date");
    await addIndexIfMissing("tasks", "idx_tasks_reminder_lookup", "reminder_sent, status, reminder_at");
    await addIndexIfMissing("notifications", "idx_notifications_user_read", "user_id, is_read, created_at");
    await addIndexIfMissing("focus_sessions", "idx_focus_user_completed", "user_id, completed_at");

    console.log("Database initialized successfully.");
  } catch (error) {
    console.error("Database initialization failed:", error);
    throw error;
  }
}

module.exports = initializeDatabase;
