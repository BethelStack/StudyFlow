function validateTask(task) {
  const { title, description, category, priority, status, due_date, reminder_at } = task;

  const categories = [
    "University",
    "Learning",
    "Daily Life",
    "Goals",
    "Personal",
  ];

  const priorities = ["high", "medium", "low"];

  const statuses = ["pending", "in-progress", "completed"];

  if (typeof title !== "string" || title.trim() === "") {
    return "Title is required.";
  }

  if (title.trim().length > 200) {
    return "Title cannot exceed 200 characters.";
  }

  if (
    description !== undefined &&
    description !== null &&
    typeof description !== "string"
  ) {
    return "Description must be a string.";
  }

  if (!categories.includes(category)) {
    return "Invalid category.";
  }

  if (!priorities.includes(priority)) {
    return "Priority must be high, medium, or low.";
  }

  if (!statuses.includes(status)) {
    return "Invalid status.";
  }

  if (due_date !== undefined && due_date !== null && due_date !== "") {
    if (
      typeof due_date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(due_date) ||
      !Number.isFinite(Date.parse(due_date)) ||
      new Date(due_date).toISOString().slice(0, 10) !== due_date
    ) {
      return "Due date must be a valid date in YYYY-MM-DD format.";
    }
  }

  if (reminder_at !== undefined && reminder_at !== null && reminder_at !== "") {
    if (typeof reminder_at !== "string") {
      return "Reminder must be a valid date and time.";
    }

    const normalized = reminder_at.includes("T")
      ? reminder_at
      : reminder_at.replace(" ", "T") + "Z";

    if (!Number.isFinite(Date.parse(normalized))) {
      return "Reminder must be a valid date and time.";
    }
  }

  return null;
}

module.exports = validateTask;
