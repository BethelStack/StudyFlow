export const TASK_CATEGORIES = [
  "University",
  "Learning",
  "Daily Life",
  "Goals",
  "Personal",
];

export const TASK_PRIORITIES = [
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

export const TASK_STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "in-progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

export const RECURRENCE_INTERVALS = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

export const CATEGORY_STYLES = {
  University: { color: "#3B5F8A", bg: "#EBF0F6" },
  Learning: { color: "#2F6F5E", bg: "#E6F0EC" },
  "Daily Life": { color: "#A66A2C", bg: "#F8F0E5" },
  Goals: { color: "#7B4B6A", bg: "#F4ECF1" },
  Personal: { color: "#5C6B73", bg: "#ECEFF1" },
};

export function getStatusLabel(status) {
  const match = TASK_STATUSES.find((item) => item.value === status);
  return match ? match.label : status;
}

export function getPriorityLabel(priority) {
  const match = TASK_PRIORITIES.find((item) => item.value === priority);
  return match ? match.label : priority;
}

export function getRecurrenceLabel(interval) {
  const match = RECURRENCE_INTERVALS.find((item) => item.value === interval);
  return match ? match.label : interval;
}

export function getCategoryStyle(category) {
  return CATEGORY_STYLES[category] || { color: "#52606D", bg: "#F2EEE5" };
}
