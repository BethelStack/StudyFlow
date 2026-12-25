import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  CheckCircle2,
  LogOut,
  Mail,
  Server,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { baseURL, healthApi, tasksApi } from "../services/api";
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
  const [serverStatus, setServerStatus] = useState("checking");

  useEffect(() => {
    refreshUser();
    tasksApi
      .stats()
      .then((res) => setStats(res.data))
      .catch(() => {});

    healthApi
      .check()
      .then(() => setServerStatus("online"))
      .catch(() => setServerStatus("offline"));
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
            Manage your account details and check your workspace connection.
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
            <h2 className="panel-title">Workspace summary</h2>
          </div>

          <div className="info-rows">
            <div className="info-row">
              <span className="info-row-label">
                <CheckCircle2 size={15} />
                Completed tasks
              </span>
              <span className="info-row-value tabular">
                {stats ? `${stats.completedTasks} / ${stats.totalTasks}` : "—"}
              </span>
            </div>

            <div className="info-row">
              <span className="info-row-label">
                <Server size={15} />
                Backend status
              </span>
              <span className="info-row-value">
                <span className={`status-dot ${serverStatus}`} />
                {serverStatus === "online"
                  ? "Connected"
                  : serverStatus === "offline"
                    ? "Unreachable"
                    : "Checking..."}
              </span>
            </div>

            <div className="info-row">
              <span className="info-row-label">API endpoint</span>
              <span className="info-row-value" style={{ fontSize: 12 }}>
                {baseURL}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Settings;
