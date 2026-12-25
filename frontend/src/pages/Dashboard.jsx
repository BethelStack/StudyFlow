import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Bell,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  ListTodo,
  Plus,
  Repeat,
  Timer,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useNotifications } from "../context/NotificationsContext";
import {
  fetchAllTasks,
  getErrorMessage,
  notificationsApi,
  tasksApi,
} from "../services/api";
import {
  TASK_CATEGORIES,
  getCategoryStyle,
  getPriorityLabel,
} from "../utils/constants";
import {
  formatDueDate,
  formatFullDate,
  formatRelativeTime,
  getGreeting,
  isOverdue,
} from "../utils/date";
import { buildTaskUpdatePayload } from "../utils/tasks";
import TaskModal from "../components/TaskModal";
import "../styles/Dashboard.css";

function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const { refreshUnreadCount } = useNotifications();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const loadDashboard = useCallback(async () => {
    try {
      setError("");
      const [statsRes, allTasks, unreadRes] = await Promise.all([
        tasksApi.stats(),
        fetchAllTasks({ sort: "deadline" }),
        notificationsApi.unread(),
      ]);
      setStats(statsRes.data);
      setTasks(allTasks);
      setNotifications(Array.isArray(unreadRes.data) ? unreadRes.data : []);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load your dashboard."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const upcomingTasks = useMemo(() => {
    return tasks.filter((task) => task.status !== "completed").slice(0, 6);
  }, [tasks]);

  const categoryBreakdown = useMemo(() => {
    const counts = {};
    for (const category of TASK_CATEGORIES) counts[category] = 0;
    for (const task of tasks) {
      if (task.category && counts[task.category] !== undefined) {
        counts[task.category] += 1;
      }
    }
    const max = Math.max(1, ...Object.values(counts));
    return TASK_CATEGORIES.map((category) => ({
      category,
      count: counts[category],
      percent: Math.round((counts[category] / max) * 100),
      style: getCategoryStyle(category),
    }));
  }, [tasks]);

  const handleCompleteTask = async (task) => {
    try {
      setTogglingId(task.id);
      const { data } = await tasksApi.update(
        task.id,
        buildTaskUpdatePayload(task, { status: "completed" }),
      );

      if (data?.nextOccurrenceId) {
        toast.success("Completed! Next recurring task has been scheduled.");
      } else {
        toast.success("Task marked as completed!");
      }
      await Promise.all([loadDashboard(), refreshUnreadCount()]);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update task."));
    } finally {
      setTogglingId(null);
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
    loadDashboard();
  };

  const firstName = user?.name?.split(" ")[0] || "Student";

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Loading your dashboard...</span>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total tasks",
      value: stats?.totalTasks ?? 0,
      icon: ListTodo,
      color: "#3A6085",
      bg: "#EBF1F6",
      to: "/tasks",
      alwaysShow: true,
    },
    {
      label: "Pending",
      value: stats?.pendingTasks ?? 0,
      icon: Clock,
      color: "#52606D",
      bg: "#F2EEE5",
      to: "/tasks?status=pending",
    },
    {
      label: "In progress",
      value: stats?.inProgressTasks ?? 0,
      icon: Timer,
      color: "#A86B14",
      bg: "#FBF3E2",
      to: "/tasks?status=in-progress",
    },
    {
      label: "Completed",
      value: stats?.completedTasks ?? 0,
      icon: CheckCircle2,
      color: "#2F6F5E",
      bg: "#E6F0EC",
      to: "/tasks?status=completed",
    },
    {
      label: "Overdue",
      value: stats?.overdueTasks ?? 0,
      icon: AlertCircle,
      color: "#B83B36",
      bg: "#FBEAE9",
      to: "/tasks?sort=deadline",
    },
  ].filter((item) => item.alwaysShow || item.value > 0);

  const completionPct = Number(stats?.completionPercentage ?? 0);

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {getGreeting()}, {firstName}
          </h1>
          <p className="page-subtitle">{formatFullDate()}</p>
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

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 18 }} role="alert">
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{error}</span>
        </div>
      )}

      <section className="stats-grid" aria-label="Task statistics">
        {statCards.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              className="stat-card"
              onClick={() => navigate(item.to)}
            >
              <div className="stat-card-top">
                <span className="stat-label">{item.label}</span>
                <span
                  className="stat-icon"
                  style={{ backgroundColor: item.bg, color: item.color }}
                >
                  <Icon size={16} />
                </span>
              </div>
              <div className="stat-value tabular">{item.value}</div>
            </button>
          );
        })}
      </section>

      <section className="card progress-card">
        <div className="progress-card-info">
          <div className="progress-header">
            <h2>Overall completion</h2>
            <span className="progress-pct tabular">{completionPct.toFixed(0)}%</span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${Math.min(100, Math.max(0, completionPct))}%` }}
            />
          </div>
          <p className="progress-meta tabular">
            {stats?.completedTasks ?? 0} of {stats?.totalTasks ?? 0} tasks completed
            {(stats?.overdueTasks ?? 0) > 0
              ? ` · ${stats.overdueTasks} overdue`
              : " · You're caught up on deadlines"}
          </p>
        </div>
      </section>

      <section className="dashboard-grid">
        <div className="card panel-card">
          <div className="panel-header">
            <h2 className="panel-title">Upcoming deadlines</h2>
            <Link to="/tasks" className="panel-link">
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {upcomingTasks.length === 0 ? (
            <div className="empty-state" style={{ padding: "32px 16px" }}>
              <div className="empty-state-icon">
                <CalendarClock size={22} />
              </div>
              <h3>All clear for now</h3>
              <p>Add a task to stay ahead of assignments, exams, and personal goals.</p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setEditingTask(null);
                  setModalOpen(true);
                }}
              >
                <Plus size={15} />
                <span>Add your first task</span>
              </button>
            </div>
          ) : (
            <div className="upcoming-list">
              {upcomingTasks.map((task) => {
                const overdue = isOverdue(task);
                const catStyle = getCategoryStyle(task.category);
                return (
                  <div
                    key={task.id}
                    className={`upcoming-item ${overdue ? "overdue" : ""}`}
                  >
                    <button
                      type="button"
                      className="check-circle"
                      disabled={togglingId === task.id}
                      onClick={() => handleCompleteTask(task)}
                      aria-label={`Mark "${task.title}" as completed`}
                    >
                      <Check size={13} strokeWidth={3} />
                    </button>

                    <button
                      type="button"
                      className="upcoming-body"
                      style={{
                        border: "none",
                        background: "transparent",
                        textAlign: "left",
                      }}
                      onClick={() => {
                        setEditingTask(task);
                        setModalOpen(true);
                      }}
                    >
                      <div className="upcoming-title">{task.title}</div>
                      <div className="upcoming-meta">
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                          <span
                            className="category-dot"
                            style={{ backgroundColor: catStyle.color }}
                          />
                          {task.category}
                        </span>
                        <span className={overdue ? "form-error-text" : ""}>
                          {overdue ? `Overdue · ${formatDueDate(task.due_date)}` : formatDueDate(task.due_date)}
                        </span>
                        {Boolean(task.is_recurring) && (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                            <Repeat size={12} />
                            {task.recurrence_interval}
                          </span>
                        )}
                        {task.reminder_at && !task.reminder_sent && (
                          <span
                            style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
                            title="Reminder scheduled"
                          >
                            <Bell size={12} />
                            Reminder set
                          </span>
                        )}
                      </div>
                    </button>

                    <span className={`badge badge-${task.priority}`}>
                      {getPriorityLabel(task.priority)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="dashboard-side">
          <div className="card panel-card">
            <div className="panel-header">
              <h2 className="panel-title">Unread reminders</h2>
              <Link to="/notifications" className="panel-link">
                See all <ArrowRight size={14} />
              </Link>
            </div>

            {notifications.length === 0 ? (
              <div className="empty-state" style={{ padding: "22px 12px" }}>
                <div className="empty-state-icon">
                  <Bell size={20} />
                </div>
                <h3>No unread reminders</h3>
                <p>Reminder alerts from upcoming deadlines will appear here.</p>
              </div>
            ) : (
              <div className="notif-preview-list">
                {notifications.slice(0, 4).map((item) => (
                  <Link
                    key={item.id}
                    to="/notifications"
                    className="notif-preview-item"
                  >
                    <span className="notif-preview-icon">
                      <Bell size={14} />
                    </span>
                    <div>
                      <div className="notif-preview-text">{item.message}</div>
                      <div className="notif-preview-time">
                        {formatRelativeTime(item.created_at)}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="card panel-card">
            <div className="panel-header">
              <h2 className="panel-title">Tasks by category</h2>
            </div>

            <div className="category-bars">
              {categoryBreakdown.map((item) => (
                <div key={item.category} className="category-bar-row">
                  <div className="category-bar-label">
                    <span className="category-bar-name">
                      <span
                        className="category-dot"
                        style={{ backgroundColor: item.style.color }}
                      />
                      {item.category}
                    </span>
                    <span className="tabular">{item.count}</span>
                  </div>
                  <div className="category-bar-track">
                    <div
                      className="category-bar-fill"
                      style={{
                        width: item.count === 0 ? "0%" : `${Math.max(8, item.percent)}%`,
                        backgroundColor: item.style.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        task={editingTask}
        onSaved={handleSaved}
      />
    </div>
  );
}

export default Dashboard;
