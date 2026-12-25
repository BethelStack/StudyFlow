import { useEffect, useState } from "react";
import { AlertCircle, Bell, Repeat, X } from "lucide-react";
import {
  RECURRENCE_INTERVALS,
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from "../utils/constants";
import {
  normalizeDateKey,
  toDateTimeLocalValue,
  toReminderIso,
} from "../utils/date";
import { getErrorMessage, tasksApi } from "../services/api";
import "./Modal.css";

function buildInitialForm(task, defaultDueDate) {
  if (task) {
    return {
      title: task.title || "",
      description: task.description || "",
      category: task.category || "University",
      priority: task.priority || "medium",
      status: task.status || "pending",
      due_date: normalizeDateKey(task.due_date),
      reminder_at: toDateTimeLocalValue(task.reminder_at),
      is_recurring: Boolean(task.is_recurring),
      recurrence_interval: task.recurrence_interval || "weekly",
    };
  }

  return {
    title: "",
    description: "",
    category: "University",
    priority: "medium",
    status: "pending",
    due_date: defaultDueDate || "",
    reminder_at: "",
    is_recurring: false,
    recurrence_interval: "weekly",
  };
}

function TaskModal({ isOpen, onClose, task = null, defaultDueDate = "", onSaved }) {
  const isEditing = Boolean(task);
  const [form, setForm] = useState(() => buildInitialForm(task, defaultDueDate));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialForm(task, defaultDueDate));
      setError("");
      setSaving(false);
    }
  }, [isOpen, task, defaultDueDate]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (event) => {
      if (event.key === "Escape" && !saving) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [isOpen, saving, onClose]);

  if (!isOpen) return null;

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      setError("Please enter a task title.");
      return;
    }
    if (trimmedTitle.length > 200) {
      setError("Title cannot exceed 200 characters.");
      return;
    }
    if (form.is_recurring && !form.due_date) {
      setError("Recurring tasks require a due date.");
      return;
    }

    const payload = {
      title: trimmedTitle,
      description: form.description.trim() || null,
      category: form.category,
      priority: form.priority,
      status: form.status,
      due_date: form.due_date || null,
      reminder_at: form.reminder_at ? toReminderIso(form.reminder_at) : null,
      is_recurring: Boolean(form.is_recurring),
      recurrence_interval: form.is_recurring ? form.recurrence_interval : null,
    };

    try {
      setSaving(true);
      const { data } = isEditing
        ? await tasksApi.update(task.id, payload)
        : await tasksApi.create(payload);

      onSaved?.({ isEditing, response: data, task: { ...task, ...payload } });
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, "Could not save task."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="task-modal-title" className="modal-title">
            {isEditing ? "Edit Task" : "Create New Task"}
          </h2>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-field">
              <label htmlFor="task-title" className="form-label">
                Title *
              </label>
              <input
                id="task-title"
                type="text"
                className="form-input"
                placeholder="e.g. Finish calculus problem set 4"
                maxLength={200}
                value={form.title}
                onChange={(event) => updateField("title", event.target.value)}
                autoFocus
              />
            </div>

            <div className="form-field">
              <label htmlFor="task-description" className="form-label">
                Description
              </label>
              <textarea
                id="task-description"
                className="form-textarea"
                placeholder="Add notes, links, or checklist details..."
                value={form.description}
                onChange={(event) => updateField("description", event.target.value)}
              />
            </div>

            <div className="modal-grid-3">
              <div className="form-field">
                <label htmlFor="task-category" className="form-label">
                  Category
                </label>
                <select
                  id="task-category"
                  className="form-select"
                  value={form.category}
                  onChange={(event) => updateField("category", event.target.value)}
                >
                  {TASK_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="task-priority" className="form-label">
                  Priority
                </label>
                <select
                  id="task-priority"
                  className="form-select"
                  value={form.priority}
                  onChange={(event) => updateField("priority", event.target.value)}
                >
                  {TASK_PRIORITIES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="task-status" className="form-label">
                  Status
                </label>
                <select
                  id="task-status"
                  className="form-select"
                  value={form.status}
                  onChange={(event) => updateField("status", event.target.value)}
                >
                  {TASK_STATUSES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="modal-grid-2">
              <div className="form-field">
                <label htmlFor="task-due-date" className="form-label">
                  Due date {form.is_recurring ? "*" : "(optional)"}
                </label>
                <input
                  id="task-due-date"
                  type="date"
                  className="form-input"
                  value={form.due_date}
                  onChange={(event) => updateField("due_date", event.target.value)}
                />
              </div>

              <div className="form-field">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <label
                    htmlFor="task-reminder-at"
                    className="form-label"
                    style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
                  >
                    <Bell size={13} />
                    <span>Reminder (optional)</span>
                  </label>
                  {form.reminder_at && (
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{
                        border: "none",
                        fontSize: 11.5,
                        fontWeight: 600,
                        padding: "1px 6px",
                        borderRadius: 6,
                      }}
                      onClick={() => updateField("reminder_at", "")}
                    >
                      Clear
                    </button>
                  )}
                </div>
                <input
                  id="task-reminder-at"
                  type="datetime-local"
                  className="form-input"
                  value={form.reminder_at}
                  onChange={(event) => updateField("reminder_at", event.target.value)}
                />
                <span className="form-hint">
                  StudyFlow sends an in-app notification when this time arrives.
                </span>
              </div>
            </div>

            <div className="modal-recurrence-box">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.is_recurring}
                  onChange={(event) => updateField("is_recurring", event.target.checked)}
                />
                <Repeat size={15} color="var(--primary)" />
                <span>Repeat this task automatically when completed</span>
              </label>

              {form.is_recurring && (
                <div className="form-field">
                  <label htmlFor="task-recurrence" className="form-label">
                    Repeat interval
                  </label>
                  <select
                    id="task-recurrence"
                    className="form-select"
                    value={form.recurrence_interval}
                    onChange={(event) =>
                      updateField("recurrence_interval", event.target.value)
                    }
                  >
                    {RECURRENCE_INTERVALS.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                  <span className="form-hint">
                    When you mark this task completed, the next occurrence will be
                    scheduled automatically.
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? (
                <>
                  <span className="spinner spinner-sm" />
                  <span>Saving...</span>
                </>
              ) : isEditing ? (
                "Save changes"
              ) : (
                "Create task"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TaskModal;
