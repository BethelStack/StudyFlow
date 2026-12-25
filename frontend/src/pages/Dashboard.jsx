import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  CheckSquare,
  Clock,
  ListTodo,
  Play,
  Plus,
  Sparkles,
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
import FocusTimer from "../components/FocusTimer";
import TaskModal from "../components/TaskModal";
import "../styles/Dashboard.css";

const STUDY_QUOTES = [
  "Turn big semesters into calm, steady progress — one focused session at a time.",
  "Small daily steps beat last-minute cramming every single time.",
  "Clear space, clear mind. Pick one priority and give it your full attention.",
  "Consistency builds confidence. Keep your study rhythm gentle and steady.",
  "Progress matters more than perfection. Start with the next small step.",
];

function getDailyQuote() {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) /
      (1000 * 60 * 60 * 24),
  );
  return STUDY_QUOTES[dayOfYear % STUDY_QUOTES.length];
}

function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const { refreshUnreadCount } = useNotifications();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState([]);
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
      setUnreadNotifications(Array.isArray(unreadRes.data) ? unreadRes.data : []);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load your StudyFlow hub."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const activeTasks = useMemo(
    () => tasks.filter((task) => task.status !== "completed"),
    [tasks],
  );

  const upNextTask = activeTasks[0] || null;

  const activeCategories = useMemo(() => {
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
    })).filter((item) => item.count > 0);
  }, [tasks]);

  const handleCompleteTask = async (task) => {
    try {
      setTogglingId(task.id);
      const { data } = await tasksApi.update(
        task.id,
        buildTaskUpdatePayload(task, { status: "completed" }),
      );
      toast.success(
        data?.nextOccurrenceId
          ? "Completed! Next recurring task has been scheduled."
          : "Nice work — task completed!",
      );
      await Promise.all([loadDashboard(), refreshUnreadCount()]);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update task."));
    } finally {
      setTogglingId(null);
    }
  };

  const handleSaved = ({ isEditing, response }) => {
    if (isEditing) {
      toast.success(
        response?.nextOccurrenceId
          ? "Task updated! Next recurring task scheduled."
          : "Task updated.",
      );
    } else {
      toast.success("Task added to your workspace!");
    }
    loadDashboard();
  };

  const scrollToFocus = () => {
    const target = document.getElementById("focus-studio");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Preparing your StudyFlow hub...</span>
      </div>
    );
  }

  const firstName = user?.name?.split(" ")[0] || "Student";
  const completionPct = Math.min(
    100,
    Math.max(0, Number(stats?.completionPercentage ?? 0)),
  );
  const ringRadius = 62;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - completionPct / 100);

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

  return (
    <div className="fade-in">
      {error && (
        <div className="alert alert-error" style={{ marginBottom: 18 }} role="alert">
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{error}</span>
        </div>
      )}

      {/* Editorial Hero Banner */}
      <section className="sf-hero">
        <div className="sf-hero-content">
          <div className="sf-hero-date">
            <Sparkles size={13} />
            <span>{formatFullDate()}</span>
          </div>
          <h1 className="sf-hero-title">
            {getGreeting()}, {firstName}
          </h1>
          <p className="sf-hero-quote">{getDailyQuote()}</p>
          <div className="sf-hero-actions">
            <button
              type="button"
              className="btn btn-hero-primary"
              onClick={() => {
                setEditingTask(null);
                setModalOpen(true);
              }}
            >
              <Plus size={16} />
              <span>Create task</span>
            </button>
            <button
              type="button"
              className="btn btn-hero-ghost"
              onClick={scrollToFocus}
            >
              <Play size={15} />
              <span>Start focus</span>
            </button>
          </div>
        </div>

        <div
          className="sf-hero-ring"
          aria-label={`${completionPct.toFixed(0)}% of tasks completed`}
        >
          <svg className="sf-progress-svg" viewBox="0 0 152 152" aria-hidden="true">
            <circle className="sf-progress-track" cx="76" cy="76" r={ringRadius} />
            <circle
              className="sf-progress-fill"
              cx="76"
              cy="76"
              r={ringRadius}
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
            />
          </svg>
          <div className="sf-hero-ring-label">
            <span className="sf-hero-pct tabular">{completionPct.toFixed(0)}%</span>
            <span className="sf-hero-ring-sub">Completed</span>
          </div>
        </div>
      </section>

      {/* Dynamic Non-Zero Stat Cards */}
      <section className="stats-grid" aria-label="Task summary">
        {statCards.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              className="stat-card"
              onClick={() => navigate(item.to)}
            >
              <div>
                <div className="stat-label">{item.label}</div>
                <div className="stat-value tabular">{item.value}</div>
              </div>
              <span
                className="stat-icon"
                style={{ backgroundColor: item.bg, color: item.color }}
              >
                <Icon size={18} />
              </span>
            </button>
          );
        })}
      </section>

      {/* Centerpiece: Focus Studio + Today's Flow */}
      <section className="dashboard-grid">
        <FocusTimer activeTasks={activeTasks} />

        <div className="dashboard-side">
          <div className="card panel-card">
            <div className="panel-header">
              <h2 className="panel-title">Up next</h2>
              <Link to="/tasks" className="panel-link">
                Manage tasks <ArrowRight size={14} />
              </Link>
            </div>

            {!upNextTask ? (
              <div className="reminder-status-row">
                <span className="reminder-status-icon">
                  <CheckCircle2 size={17} />
                </span>
                <div>
                  <div className="reminder-status-text">Nothing urgent waiting</div>
                  <div className="reminder-status-sub">
                    Add a study goal or enjoy a calm break.
                  </div>
                </div>
              </div>
            ) : (
              <div
                className={`upnext-box ${isOverdue(upNextTask) ? "overdue" : ""}`}
              >
                <button
                  type="button"
                  className="check-circle"
                  disabled={togglingId === upNextTask.id}
                  onClick={() => handleCompleteTask(upNextTask)}
                  aria-label={`Complete "${upNextTask.title}"`}
                >
                  <Check size={13} strokeWidth={3} />
                </button>
                <button
                  type="button"
                  className="upnext-body"
                  onClick={() => {
                    setEditingTask(upNextTask);
                    setModalOpen(true);
                  }}
                >
                  <div className="upnext-title">{upNextTask.title}</div>
                  <div className="upnext-meta">
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                      }}
                    >
                      <span
                        className="category-dot"
                        style={{
                          backgroundColor: getCategoryStyle(upNextTask.category).color,
                        }}
                      />
                      {upNextTask.category}
                    </span>
                    <span className={isOverdue(upNextTask) ? "form-error-text" : ""}>
                      {isOverdue(upNextTask)
                        ? `Overdue · ${formatDueDate(upNextTask.due_date)}`
                        : formatDueDate(upNextTask.due_date)}
                    </span>
                  </div>
                </button>
                <span className={`badge badge-${upNextTask.priority}`}>
                  {getPriorityLabel(upNextTask.priority)}
                </span>
              </div>
            )}
          </div>

          <div className="card panel-card">
            <div className="panel-header">
              <h2 className="panel-title">Study balance</h2>
            </div>

            {activeCategories.length === 0 ? (
              <div className="reminder-status-row">
                <span className="reminder-status-icon">
                  <Sparkles size={16} />
                </span>
                <div>
                  <div className="reminder-status-text">Ready to plan</div>
                  <div className="reminder-status-sub">
                    Categories appear automatically as you add tasks.
                  </div>
                </div>
              </div>
            ) : (
              <div className="category-bars">
                {activeCategories.map((item) => (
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
                          width: `${Math.max(10, item.percent)}%`,
                          backgroundColor: item.style.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card panel-card">
            <div className="panel-header">
              <h2 className="panel-title">Reminders</h2>
              <Link to="/notifications" className="panel-link">
                Open <ArrowRight size={14} />
              </Link>
            </div>

            <Link to="/notifications" className="reminder-status-row">
              <span className="reminder-status-icon">
                <Bell size={16} />
              </span>
              <div>
                <div className="reminder-status-text">
                  {unreadNotifications.length > 0
                    ? unreadNotifications[0].message
                    : "You're all caught up"}
                </div>
                <div className="reminder-status-sub">
                  {unreadNotifications.length > 0
                    ? `${unreadNotifications.length} unread · ${formatRelativeTime(unreadNotifications[0].created_at)}`
                    : "No unread reminders right now"}
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Workspace Hub Launch Cards */}
      <section className="hub-grid" aria-label="Explore StudyFlow">
        <Link to="/tasks" className="hub-card">
          <div className="hub-card-top">
            <span
              className="hub-icon"
              style={{ backgroundColor: "#E6F0EC", color: "#2F6F5E" }}
            >
              <CheckSquare size={19} />
            </span>
            <ArrowRight size={17} className="hub-arrow" />
          </div>
          <h3>My Tasks</h3>
          <p>
            Search, filter, prioritize, and automate recurring coursework or daily
            study habits.
          </p>
          <span className="hub-meta tabular">
            {activeTasks.length} active{" "}
            {activeTasks.length === 1 ? "task" : "tasks"}
          </span>
        </Link>

        <Link to="/calendar" className="hub-card">
          <div className="hub-card-top">
            <span
              className="hub-icon"
              style={{ backgroundColor: "#EBF1F6", color: "#3A6085" }}
            >
              <CalendarDays size={19} />
            </span>
            <ArrowRight size={17} className="hub-arrow" />
          </div>
          <h3>Study Calendar</h3>
          <p>
            Map every exam, assignment, and deadline across the month so nothing
            sneaks up on you.
          </p>
          <span className="hub-meta">View month schedule</span>
        </Link>

        <Link to="/notifications" className="hub-card">
          <div className="hub-card-top">
            <span
              className="hub-icon"
              style={{ backgroundColor: "#FBF3E2", color: "#A86B14" }}
            >
              <Bell size={19} />
            </span>
            <ArrowRight size={17} className="hub-arrow" />
          </div>
          <h3>Notifications</h3>
          <p>
            Review scheduled reminders and jump straight into any task when it is
            time to act.
          </p>
          <span className="hub-meta tabular">
            {unreadNotifications.length > 0
              ? `${unreadNotifications.length} unread`
              : "All caught up"}
          </span>
        </Link>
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
