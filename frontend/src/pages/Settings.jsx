import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  ListTodo,
  LogOut,
  Mail,
  Timer,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { tasksApi } from "../services/api";
import "../styles/Settings.css";

function getInitials(name) {
  if (!name) return "S";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function Settings() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);

  useEffect(() => {
    refreshUser();
    tasksApi
      .stats()
      .then((res) => setStats(res.data))
      .catch(() => {});
  }, [refreshUser]);

  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "—";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">
            Manage your account details and review your study progress.
          </p>
        </div>
      </div>

      <div className="settings-grid">
        <section className="card settings-card">
          <div className="profile-hero">
            <div className="avatar avatar-lg">{getInitials(user?.name)}</div>
            <div>
              <h2>{user?.name || "Student"}</h2>
              <p>{user?.email || ""}</p>
            </div>
          </div>

          <div className="info-rows">
            <div className="info-row">
              <span className="info-row-label">
                <User size={15} />
                Full name
              </span>
              <span className="info-row-value">{user?.name || "—"}</span>
            </div>

            <div className="info-row">
              <span className="info-row-label">
                <Mail size={15} />
                Email address
              </span>
              <span className="info-row-value">{user?.email || "—"}</span>
            </div>

            <div className="info-row">
              <span className="info-row-label">
                <CalendarDays size={15} />
                Member since
              </span>
              <span className="info-row-value">{joinedDate}</span>
            </div>
          </div>

          <div className="settings-actions">
            <button
              type="button"
              className="btn btn-danger-soft"
              onClick={handleLogout}
            >
              <LogOut size={15} />
              <span>Sign out of StudyFlow</span>
            </button>
          </div>
        </section>

        <section className="card settings-card">
          <div className="panel-header">
            <h2 className="panel-title">Study progress</h2>
          </div>

          <div className="info-rows">
            <div className="info-row">
              <span className="info-row-label">
                <ListTodo size={15} />
                Total tasks
              </span>
              <span className="info-row-value tabular">
                {stats ? stats.totalTasks : "—"}
              </span>
            </div>

            <div className="info-row">
              <span className="info-row-label">
                <Clock size={15} />
                Pending
              </span>
              <span className="info-row-value tabular">
                {stats ? stats.pendingTasks : "—"}
              </span>
            </div>

            <div className="info-row">
              <span className="info-row-label">
                <Timer size={15} />
                In progress
              </span>
              <span className="info-row-value tabular">
                {stats ? stats.inProgressTasks : "—"}
              </span>
            </div>

            <div className="info-row">
              <span className="info-row-label">
                <CheckCircle2 size={15} />
                Completed
              </span>
              <span className="info-row-value tabular">
                {stats
                  ? `${stats.completedTasks} (${Number(stats.completionPercentage).toFixed(0)}%)`
                  : "—"}
              </span>
            </div>

            <div className="info-row">
              <span className="info-row-label">
                <AlertCircle size={15} />
                Overdue
              </span>
              <span className="info-row-value tabular">
                {stats ? stats.overdueTasks : "—"}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Settings;
