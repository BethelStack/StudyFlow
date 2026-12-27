import { createPortal } from "react-dom";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Bell,
  CalendarDays,
  CheckSquare,
  Play,
  Plus,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  fetchAllTasks,
  getErrorMessage,
  notificationsApi,
  tasksApi,
} from "../services/api";
import { formatFullDate, getGreeting } from "../utils/date";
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
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [focusOpen, setFocusOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      setError("");
      const [statsRes, allTasks, countRes] = await Promise.all([
        tasksApi.stats(),
        fetchAllTasks({ sort: "deadline" }),
        notificationsApi.unreadCount(),
      ]);
      setStats(statsRes.data);
      setTasks(allTasks);
      setUnreadCount(Number(countRes.data?.unreadCount || 0));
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

  const handleSaved = () => {
    toast.success("Task created!");
    navigate("/tasks");
  };

  if (focusOpen) {
    return createPortal(
      <FocusTimer
        activeTasks={activeTasks}
        onExit={() => setFocusOpen(false)}
        exitLabel="Back to Dashboard"
      />,
      document.body,
    );
  }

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
              onClick={() => setModalOpen(true)}
            >
              <Plus size={16} />
              <span>Create task</span>
            </button>
            <button
              type="button"
              className="btn btn-hero-ghost"
              onClick={() => setFocusOpen(true)}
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
          <span className="hub-meta">Open task board</span>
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
            {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
          </span>
        </Link>
      </section>

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={handleSaved}
      />
    </div>
  );
}

export default Dashboard;
