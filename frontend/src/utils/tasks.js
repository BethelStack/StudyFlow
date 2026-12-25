import { normalizeDateKey, toReminderIso, toDateTimeLocalValue } from "./date";

/**
 * Build a complete PUT /tasks/:id payload preserving all fields
 * so quick status toggles never accidentally clear reminders or recurrence settings.
 */
export function buildTaskUpdatePayload(task, overrides = {}) {
  const isRecurring =
    overrides.is_recurring !== undefined
      ? Boolean(overrides.is_recurring)
      : Boolean(task.is_recurring);

  const reminderInput =
    overrides.reminder_at !== undefined
      ? overrides.reminder_at
      : task.reminder_at
        ? toReminderIso(toDateTimeLocalValue(task.reminder_at))
        : null;

  return {
    title: overrides.title !== undefined ? overrides.title : task.title,
    description:
      overrides.description !== undefined
        ? overrides.description
        : task.description || null,
    category:
      overrides.category !== undefined ? overrides.category : task.category,
    priority:
      overrides.priority !== undefined ? overrides.priority : task.priority,
    status: overrides.status !== undefined ? overrides.status : task.status,
    due_date:
      overrides.due_date !== undefined
        ? normalizeDateKey(overrides.due_date) || null
        : normalizeDateKey(task.due_date) || null,
    reminder_at: reminderInput,
    is_recurring: isRecurring,
    recurrence_interval: isRecurring
      ? overrides.recurrence_interval !== undefined
        ? overrides.recurrence_interval
        : task.recurrence_interval
      : null,
  };
}
