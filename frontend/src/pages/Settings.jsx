import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CalendarDays,
  Camera,
  CheckCircle2,
  Clock,
  ListTodo,
  LogOut,
  Mail,
  Timer,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { authApi, getErrorMessage, tasksApi } from "../services/api";
import { compressAvatarFile } from "../utils/image";
import Avatar from "../components/Avatar";
import "../styles/Settings.css";

function Settings() {
  const { user, refreshUser, updateUser, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const fileInputRef = useRef(null);
  const [stats, setStats] = useState(null);
  const [uploading, setUploading] = useState(false);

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

  const openFilePicker = () => {
    if (!uploading) {
      fileInputRef.current?.click();
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      setUploading(true);
      const compressed = await compressAvatarFile(file);
      const { data } = await authApi.updateProfile({ avatar_url: compressed });
      if (data?.user) {
        updateUser(data.user);
      }
      toast.success("Profile picture updated!");
    } catch (err) {
      toast.error(
        err?.response
          ? getErrorMessage(err, "Could not update profile picture.")
          : err.message || "Could not process image.",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      setUploading(true);
      const { data } = await authApi.updateProfile({ avatar_url: null });
      if (data?.user) {
        updateUser(data.user);
      }
      toast.success("Profile picture removed.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not remove profile picture."));
    } finally {
      setUploading(false);
    }
  };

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
            <div className="profile-avatar-wrap">
              <Avatar user={user} size="lg" />
              <button
                type="button"
                className="profile-avatar-overlay"
                onClick={openFilePicker}
                disabled={uploading}
                aria-label="Upload profile picture"
                title="Change profile picture"
              >
                <Camera size={13} />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleFileChange}
                hidden
              />
            </div>

            <div className="profile-hero-info">
              <h2>{user?.name || "Student"}</h2>
              <p>{user?.email || ""}</p>

              <div className="profile-photo-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={openFilePicker}
                  disabled={uploading}
                >
                  <Upload size={13} />
                  <span>
                    {uploading
                      ? "Saving..."
                      : user?.avatar_url
                        ? "Change photo"
                        : "Add photo"}
                  </span>
                </button>

                {user?.avatar_url && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={handleRemoveAvatar}
                    disabled={uploading}
                  >
                    <Trash2 size={13} />
                    <span>Remove</span>
                  </button>
                )}
              </div>
              <div className="profile-photo-hint">
                Optional · PNG, JPG, WebP, or GIF (max 5 MB)
              </div>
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

            {stats && stats.pendingTasks > 0 && (
              <div className="info-row">
                <span className="info-row-label">
                  <Clock size={15} />
                  Pending
                </span>
                <span className="info-row-value tabular">
                  {stats.pendingTasks}
                </span>
              </div>
            )}

            {stats && stats.inProgressTasks > 0 && (
              <div className="info-row">
                <span className="info-row-label">
                  <Timer size={15} />
                  In progress
                </span>
                <span className="info-row-value tabular">
                  {stats.inProgressTasks}
                </span>
              </div>
            )}

            {stats && stats.completedTasks > 0 && (
              <div className="info-row">
                <span className="info-row-label">
                  <CheckCircle2 size={15} />
                  Completed
                </span>
                <span className="info-row-value tabular">
                  {`${stats.completedTasks} (${Number(stats.completionPercentage).toFixed(0)}%)`}
                </span>
              </div>
            )}

            {stats && stats.overdueTasks > 0 && (
              <div className="info-row">
                <span className="info-row-label">
                  <AlertCircle size={15} />
                  Overdue
                </span>
                <span className="info-row-value tabular">
                  {stats.overdueTasks}
                </span>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Settings;
