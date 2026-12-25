import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  ListTodo,
  Pencil,
  Plus,
  Repeat,
  RotateCcw,
  Search,
  Timer,
  Trash2,
} from "lucide-react";
import { useToast } from "../context/ToastContext";
import { getErrorMessage, tasksApi } from "../services/api";
import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
  getCategoryStyle,
  getPriorityLabel,
  getRecurrenceLabel,
  getStatusLabel,
} from "../utils/constants";
import {
  formatDueDate,
  formatReminderDateTime,
  isOverdue,
} from "../utils/date";
import { buildTaskUpdatePayload } from "../utils/tasks";
import TaskModal from "../components/TaskModal";
import ConfirmModal from "../components/ConfirmModal";
import "../styles/Tasks.css";

const PAGE_SIZE = 10;

const NEXT_STATUS = {
  pending: "in-progress",
  "in-progress": "completed",
  completed: "pending",
};

function Tasks() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const status = searchParams.get("status") || "";
  const priority = searchParams.get("priority") || "";
  const category = searchParams.get("category") || "";
  const sort = searchParams.get("sort") || "";
  const urlSearch = searchParams.get("search") || "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  const updateParam = useCallback(
    (updates, resetPage = true) => {
      const next = new URLSearchParams(searchParams);
      for (const [key, value] of Object.entries(updates)) {
        if (value) {
          next.set(key, String(value));
        } else {
          next.delete(key);
        }
      }
      if (resetPage) {
        next.delete("page");
      }
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  // Debounce search input into URL param
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlSearch) return;
    const timeoutId = window.setTimeout(() => {
      updateParam({ search: trimmed });
    }, 320);
    return () => window.clearTimeout(timeoutId);
  }, [searchInput, urlSearch, updateParam]);

  const loadStats = useCallback(async () => {
    try {
      const { data } = await tasksApi.stats();
      setStats(data);
    } catch {
      // Keep previous stats silently
    }
  }, []);

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const params = { page, limit: PAGE_SIZE };
      if (status) params.status = status;
      if (priority) params.priority = priority;
      if (category) params.category = category;
      if (sort) params.sort = sort;
      if (urlSearch.trim()) params.search = urlSearch.trim();

      const { data } = await tasksApi.list(params);
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load tasks."));
    } finally {
      setLoading(false);
    }
  }, [page, status, priority, category, sort, urlSearch]);

  useEffect(() => {
    loadTasks();
    loadStats();
  }, [loadTasks, loadStats]);

  const hasFilters = Boolean(status || priority || category || sort || urlSearch);

  const handleStatusChange = async (task, nextStatus) => {
    try {
      setUpdatingId(task.id);
      const { data } = await tasksApi.update(
        task.id,
        buildTaskUpdatePayload(task, { status: nextStatus }),
      );

      if (data?.nextOccurrenceId) {
        toast.success("Completed! Next recurring task has been scheduled.");
      } else {
        toast.success(`Status updated to ${getStatusLabel(nextStatus)}.`);
      }
      await Promise.all([loadTasks(), loadStats()]);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update task status."));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await tasksApi.remove(deleteTarget.id);
      toast.success("Task deleted.");
      setDeleteTarget(null);
      await Promise.all([loadTasks(), loadStats()]);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete task."));
    } finally {
      setDeleting(false);
    }
  };

  const handleSaved = ({ isEditing, response }) => {
    if (isEditing) {
      if (response?.nextOccurrenceId) {
        toast.success("Task updated! Next recurring task scheduled.");
      } else {
        toast.success("Task updated.");
      }
    } else {
      toast.success("Task created!");
    }
    loadTasks();
    loadStats();
  };

  const statCards = [
    {
      key: "total",
      label: "Total tasks",
      value: stats?.totalTasks ?? 0,
      icon: ListTodo,
      color: "#3A6085",
      bg: "#EBF1F6",
      active: !status && !sort,
      onClick: () => updateParam({ status: "", sort: "" }),
      alwaysShow: true,
    },
    {
      key: "pending",
      label: "Pending",
      value: stats?.pendingTasks ?? 0,
      icon: Clock,
      color: "#52606D",
      bg: "#F2EEE5",
      active: status === "pending",
      onClick: () => updateParam({ status: "pending" }),
    },
    {
      key: "in-progress",
      label: "In progress",
      value: stats?.inProgressTasks ?? 0,
      icon: Timer,
      color: "#A86B14",
      bg: "#FBF3E2",
      active: status === "in-progress",
      onClick: () => updateParam({ status: "in-progress" }),
    },
    {
      key: "completed",
      label: "Completed",
      value: stats?.completedTasks ?? 0,
      icon: CheckCircle2,
      color: "#2F6F5E",
      bg: "#E6F0EC",
      active: status === "completed",
      onClick: () => updateParam({ status: "completed" }),
    },
    {
      key: "overdue",
      label: "Overdue",
      value: stats?.overdueTasks ?? 0,
      icon: AlertCircle,
      color: "#B83B36",
      bg: "#FBEAE9",
      active: false,
      onClick: () => updateParam({ status: "", sort: "deadline" }),
    },
  ].filter((item) => item.alwaysShow || item.value > 0);

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Tasks</h1>
          <p className="page-subtitle">
            Organize, filter, and stay on top of every assignment and goal.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditingTask(null);
            setModalOpen(true);
          }}
        >
          <Plus size={17} />
          <span>New task</span>
        </button>
      </div>

      {stats && (
        <section className="tasks-stats-grid" aria-label="Task summary">
          {statCards.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                className={`tasks-stat-card ${item.active ? "active" : ""}`}
                onClick={item.onClick}
              >
                <div>
                  <div className="tasks-stat-label">{item.label}</div>
                  <div className="tasks-stat-value tabular">{item.value}</div>
                </div>
                <span
                  className="tasks-stat-icon"
                  style={{ backgroundColor: item.bg, color: item.color }}
                >
                  <Icon size={17} />
                </span>
              </button>
            );
          })}
        </section>
      )}

      <section className="card tasks-toolbar" aria-label="Task filters">
        <div className="tasks-toolbar-top">
          <div className="tasks-search-wrap">
            <Search size={16} className="tasks-search-icon" />
            <input
              type="text"
              className="form-input tasks-search-input"
              placeholder="Search tasks by title..."
              value={searchInput}
              maxLength={100}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </div>
        </div>

        <div className="tasks-filters-row">
          <select
            className="form-select"
            aria-label="Filter by status"
            value={status}
            onChange={(event) => updateParam({ status: event.target.value })}
          >
            <option value="">All statuses</option>
            {TASK_STATUSES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            aria-label="Filter by priority"
            value={priority}
            onChange={(event) => updateParam({ priority: event.target.value })}
          >
            <option value="">All priorities</option>
            {TASK_PRIORITIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            aria-label="Filter by category"
            value={category}
            onChange={(event) => updateParam({ category: event.target.value })}
          >
            <option value="">All categories</option>
            {TASK_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            aria-label="Sort tasks"
            value={sort}
            onChange={(event) => updateParam({ sort: event.target.value })}
          >
            <option value="">Newest first</option>
            <option value="deadline">Deadline (soonest)</option>
            <option value="deadline_desc">Deadline (latest)</option>
          </select>

          <button
            type="button"
            className="btn btn-secondary"
            disabled={!hasFilters}
            onClick={() => {
              setSearchInput("");
              setSearchParams({}, { replace: true });
            }}
          >
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
        </div>
      </section>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 18 }} role="alert">
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="page-loader">
          <div className="spinner" />
          <span>Loading tasks...</span>
        </div>
      ) : tasks.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">
            <CheckSquare size={22} />
          </div>
          <h3>{hasFilters ? "No matching tasks" : "No tasks yet"}</h3>
          <p>
            {hasFilters
              ? "Try adjusting or clearing your filters to see more tasks."
              : "Create your first task to start tracking assignments, study sessions, and goals."}
          </p>
          {hasFilters ? (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSearchInput("");
                setSearchParams({}, { replace: true });
              }}
            >
              Clear filters
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setEditingTask(null);
                setModalOpen(true);
              }}
            >
              <Plus size={15} />
              <span>Create task</span>
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="task-list">
            {tasks.map((task) => {
              const completed = task.status === "completed";
              const overdue = isOverdue(task);
              const catStyle = getCategoryStyle(task.category);
              const nextStatus = NEXT_STATUS[task.status] || "pending";

              return (
                <article
                  key={task.id}
                  className={`task-card ${completed ? "completed" : ""} ${overdue ? "overdue" : ""}`}
                >
                  <button
                    type="button"
                    className={`check-circle task-card-check ${completed ? "done" : ""}`}
                    disabled={updatingId === task.id}
                    onClick={() =>
                      handleStatusChange(task, completed ? "pending" : "completed")
                    }
                    aria-label={
                      completed
                        ? `Mark "${task.title}" as pending`
                        : `Mark "${task.title}" as completed`
                    }
                  >
                    <Check size={13} strokeWidth={3} />
                  </button>

                  <div className="task-card-body">
                    <div className="task-card-title-row">
                      <h3 className="task-card-title">{task.title}</h3>
                      <span className={`badge badge-${task.priority}`}>
                        {getPriorityLabel(task.priority)}
                      </span>
                    </div>

                    {task.description && (
                      <p className="task-card-desc">{task.description}</p>
                    )}

                    <div className="task-card-meta">
                      <span
                        className="badge"
                        style={{ backgroundColor: catStyle.bg, color: catStyle.color }}
                      >
                        {task.category}
                      </span>

                      <span className={`meta-chip ${overdue ? "overdue" : ""}`}>
                        <Calendar size={12} />
                        {overdue
                          ? `Overdue · ${formatDueDate(task.due_date)}`
                          : formatDueDate(task.due_date)}
                      </span>

                      {Boolean(task.is_recurring) && task.recurrence_interval && (
                        <span className="meta-chip">
                          <Repeat size={12} />
                          {getRecurrenceLabel(task.recurrence_interval)}
                        </span>
                      )}

                      {task.reminder_at && (
                        <span className="meta-chip" title={Boolean(task.reminder_sent) ? "Reminder sent" : "Reminder scheduled"}>
                          <Bell size={12} />
                          {formatReminderDateTime(task.reminder_at)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="task-card-actions">
                    <button
                      type="button"
                      className={`badge badge-${task.status} status-cycle-btn`}
                      disabled={updatingId === task.id}
                      title={`Click to mark as ${getStatusLabel(nextStatus)}`}
                      onClick={() => handleStatusChange(task, nextStatus)}
                    >
                      {getStatusLabel(task.status)}
                    </button>

                    <button
                      type="button"
                      className="btn-icon"
                      aria-label={`Edit "${task.title}"`}
                      onClick={() => {
                        setEditingTask(task);
                        setModalOpen(true);
                      }}
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      type="button"
                      className="btn-icon danger"
                      aria-label={`Delete "${task.title}"`}
                      onClick={() => setDeleteTarget(task)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="pagination-bar">
            <span className="pagination-info tabular">
              Page {page} · Showing {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
            </span>
            <div className="pagination-controls">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={page <= 1}
                onClick={() => updateParam({ page: page - 1 }, false)}
              >
                <ChevronLeft size={15} />
                <span>Previous</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={tasks.length < PAGE_SIZE}
                onClick={() => updateParam({ page: page + 1 }, false)}
              >
                <span>Next</span>
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </>
      )}

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        task={editingTask}
        onSaved={handleSaved}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete task?"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title}"?`
            : ""
        }
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default Tasks;
