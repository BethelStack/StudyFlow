/**
 * Normalize MySQL DATE or ISO strings to YYYY-MM-DD without timezone shifts.
 */
export function normalizeDateKey(value) {
  if (!value) return "";
  if (typeof value === "string") {
    const match = value.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) return match[1];
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateKey) {
  if (!dateKey) return null;
  const normalized = normalizeDateKey(dateKey);
  if (!normalized) return null;
  const [year, month, day] = normalized.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function isOverdue(task) {
  if (!task || task.status === "completed" || !task.due_date) return false;
  const dueKey = normalizeDateKey(task.due_date);
  if (!dueKey) return false;
  return dueKey < getTodayKey();
}

export function formatDueDate(dateValue) {
  const key = normalizeDateKey(dateValue);
  if (!key) return "No due date";

  const todayKey = getTodayKey();
  if (key === todayKey) return "Today";

  const date = parseLocalDate(key);
  const today = parseLocalDate(todayKey);
  const diffDays = Math.round((date - today) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) return "Tomorrow";
  if (diffDays === -1) return "Yesterday";

  const sameYear = date.getFullYear() === today.getFullYear();
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  });
}

export function formatFullDate(date = new Date()) {
  const target = typeof date === "string" ? parseLocalDate(date) : date;
  if (!target) return "";
  return target.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function formatRelativeTime(timestamp) {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return "Just now";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
  });
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function buildCalendarDays(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const startWeekday = firstDay.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, monthIndex, 0).getDate();

  const cells = [];

  for (let i = startWeekday - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i;
    const date = new Date(year, monthIndex - 1, day);
    cells.push({ date, key: normalizeDateKey(date), inMonth: false });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, monthIndex, day);
    cells.push({ date, key: normalizeDateKey(date), inMonth: true });
  }

  const remaining = cells.length % 7 === 0 ? 0 : 7 - (cells.length % 7);
  for (let day = 1; day <= remaining; day++) {
    const date = new Date(year, monthIndex + 1, day);
    cells.push({ date, key: normalizeDateKey(date), inMonth: false });
  }

  return cells;
}

export function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Convert stored UTC reminder_at (ISO or MySQL DATETIME) into a local datetime-local input value.
 */
export function toDateTimeLocalValue(value) {
  if (!value) return "";
  const raw = typeof value === "string" ? value.trim() : value;
  const isoCandidate =
    typeof raw === "string" && !raw.includes("T")
      ? `${raw.replace(" ", "T")}Z`
      : raw;
  const date = new Date(isoCandidate);
  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Convert a local datetime-local input value into a UTC ISO string for the backend API.
 */
export function toReminderIso(localValue) {
  if (!localValue) return null;
  const date = new Date(localValue);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export function formatReminderDateTime(value) {
  if (!value) return "";
  const raw = typeof value === "string" ? value.trim() : value;
  const isoCandidate =
    typeof raw === "string" && !raw.includes("T")
      ? `${raw.replace(" ", "T")}Z`
      : raw;
  const date = new Date(isoCandidate);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
