const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

const validateTask = require("../middleware/validateTask");
const createRateLimiter = require("../middleware/rateLimit");
const errorHandler = require("../middleware/errorHandler");
const authenticateToken = require("../middleware/authenticateToken");

function createMockRes() {
  const headers = {};
  const res = {
    statusCode: 200,
    body: undefined,
    headersSent: false,
    set(key, value) {
      headers[key] = value;
      return res;
    },
    getHeader(key) {
      return headers[key];
    },
    status(code) {
      res.statusCode = code;
      return res;
    },
    json(payload) {
      res.body = payload;
      res.headersSent = true;
      return res;
    },
  };
  return res;
}

test("validateTask accepts a valid task with due_date and reminder_at", () => {
  const err = validateTask({
    title: "Study networks chapter 4",
    description: "Focus on TCP congestion control",
    category: "University",
    priority: "high",
    status: "pending",
    due_date: "2027-01-15",
    reminder_at: "2027-01-14T18:00:00.000Z",
  });
  assert.equal(err, null);
});

test("validateTask rejects invalid title, category, priority, status, and dates", () => {
  const base = {
    title: "Valid task",
    category: "University",
    priority: "medium",
    status: "pending",
  };

  assert.equal(validateTask({ ...base, title: "   " }), "Title is required.");
  assert.equal(
    validateTask({ ...base, title: "a".repeat(201) }),
    "Title cannot exceed 200 characters.",
  );
  assert.equal(validateTask({ ...base, category: "Random" }), "Invalid category.");
  assert.equal(
    validateTask({ ...base, priority: "urgent" }),
    "Priority must be high, medium, or low.",
  );
  assert.equal(validateTask({ ...base, status: "archived" }), "Invalid status.");
  assert.equal(
    validateTask({ ...base, due_date: "2027-02-30" }),
    "Due date must be a valid date in YYYY-MM-DD format.",
  );
  assert.equal(
    validateTask({ ...base, reminder_at: "not-a-date" }),
    "Reminder must be a valid date and time.",
  );
});

test("createRateLimiter allows requests up to max then returns 429 with Retry-After", () => {
  const limiter = createRateLimiter({
    windowMs: 60_000,
    max: 2,
    message: "Slow down",
  });
  const req = { ip: "127.0.0.10" };

  let nextCalls = 0;
  const res1 = createMockRes();
  limiter(req, res1, () => {
    nextCalls += 1;
  });
  const res2 = createMockRes();
  limiter(req, res2, () => {
    nextCalls += 1;
  });
  const res3 = createMockRes();
  limiter(req, res3, () => {
    nextCalls += 1;
  });

  assert.equal(nextCalls, 2);
  assert.equal(res3.statusCode, 429);
  assert.equal(res3.body.message, "Slow down");
  assert.ok(Number(res3.getHeader("Retry-After")) >= 1);
});

test("errorHandler hides internal 500 messages and delegates when headersSent", () => {
  const origError = console.error;
  console.error = () => {};
  try {
    const res500 = createMockRes();
    errorHandler(new Error("DB password leaked"), {}, res500, () => {});
    assert.equal(res500.statusCode, 500);
    assert.equal(res500.body.message, "Internal server error.");

    const res400 = createMockRes();
    const customErr = new Error("Bad input");
    customErr.status = 400;
    errorHandler(customErr, {}, res400, () => {});
    assert.equal(res400.statusCode, 400);
    assert.equal(res400.body.message, "Bad input");

    let delegated = false;
    errorHandler(new Error("after headers"), {}, { headersSent: true }, () => {
      delegated = true;
    });
    assert.equal(delegated, true);
  } finally {
    console.error = origError;
  }
});

test("authenticateToken verifies bearer JWTs accurately", () => {
  const prevSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "test-secret-key-for-unit-tests";

  try {
    // Missing header
    const resMissing = createMockRes();
    authenticateToken({ headers: {} }, resMissing, () => {
      throw new Error("Should not call next");
    });
    assert.equal(resMissing.statusCode, 401);

    // Invalid token
    const resInvalid = createMockRes();
    authenticateToken(
      { headers: { authorization: "Bearer bad.token.value" } },
      resInvalid,
      () => {
        throw new Error("Should not call next");
      },
    );
    assert.equal(resInvalid.statusCode, 401);

    // Valid token
    const token = jwt.sign({ id: 42, email: "student@example.com" }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });
    const reqValid = { headers: { authorization: `Bearer ${token}` } };
    const resValid = createMockRes();
    let passed = false;
    authenticateToken(reqValid, resValid, () => {
      passed = true;
    });
    assert.equal(passed, true);
    assert.equal(reqValid.user.id, 42);
    assert.equal(reqValid.user.email, "student@example.com");
  } finally {
    process.env.JWT_SECRET = prevSecret;
  }
});
