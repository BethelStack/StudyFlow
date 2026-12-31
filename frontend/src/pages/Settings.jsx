import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  ListTodo,
  Lock,
  LogOut,
  Mail,
  Pencil,
  Timer,
  Trash2,
  Upload,
  User,
  X,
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

  // Edit display name state
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [savingName, setSavingName] = useState(false);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  // Delete account state
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [showDeletePassword, setShowDeletePassword] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);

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

  const startEditName = () => {
    setNameInput(user?.name || "");
    setEditingName(true);
  };

  const handleSaveName = async (event) => {
    event.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      toast.error("Name cannot be empty.");
      return;
    }
    if (trimmed === user?.name) {
      setEditingName(false);
      return;
    }

    try {
      setSavingName(true);
      const { data } = await authApi.updateProfile({ name: trimmed });
      if (data?.user) {
        updateUser(data.user);
      }
      setEditingName(false);
      toast.success("Name updated!");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update name."));
    } finally {
      setSavingName(false);
    }
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();
    setPasswordError("");

    if (!currentPassword || !newPassword) {
      setPasswordError("Please fill in your current and new passwords.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("New password must contain at least 8 characters.");
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError("New password must be different from your current password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    try {
      setSavingPassword(true);
      await authApi.changePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password updated successfully!");
    } catch (err) {
      setPasswordError(getErrorMessage(err, "Could not update password."));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const handleDeleteAccount = async (event) => {
    event.preventDefault();
    setDeleteError("");

    if (!deletePassword) {
      setDeleteError("Please enter your password to confirm deletion.");
      return;
    }

    try {
      setDeletingAccount(true);
      await authApi.deleteAccount(deletePassword);
      logout();
      toast.success("Your account has been deleted.");
      navigate("/", { replace: true });
    } catch (err) {
      setDeleteError(getErrorMessage(err, "Could not delete your account."));
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">
            Manage your account details, security, and study progress.
          </p>
        </div>
      </div>

      <div className="settings-grid">
        <div className="settings-stack">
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

                {editingName ? (
                  <form className="inline-name-form" onSubmit={handleSaveName}>
                    <input
                      type="text"
                      className="form-input inline-name-input"
                      maxLength={100}
                      value={nameInput}
                      onChange={(event) => setNameInput(event.target.value)}
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="btn btn-primary btn-sm"
                      disabled={savingName}
                      aria-label="Save name"
                    >
                      <Check size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={savingName}
                      onClick={() => setEditingName(false)}
                      aria-label="Cancel name edit"
                    >
                      <X size={14} />
                    </button>
                  </form>
                ) : (
                  <div className="info-row-editable">
                    <span className="info-row-value">{user?.name || "—"}</span>
                    <button
                      type="button"
                      className="btn-icon"
                      aria-label="Edit name"
                      title="Edit name"
                      onClick={startEditName}
                    >
                      <Pencil size={14} />
                    </button>
                  </div>
                )}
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
            <div className="panel-header" style={{ marginBottom: 16 }}>
              <h2 className="panel-title" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <Lock size={16} color="var(--primary)" />
                <span>Change password</span>
              </h2>
            </div>

            <form className="password-form" onSubmit={handleChangePassword} noValidate>
              {passwordError && (
                <div className="alert alert-error" role="alert">
                  <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{passwordError}</span>
                </div>
              )}

              <div className="form-field">
                <label htmlFor="current-password" className="form-label">
                  Current password
                </label>
                <div className="password-input-wrap">
                  <input
                    id="current-password"
                    type={showCurrentPassword ? "text" : "password"}
                    className="form-input"
                    autoComplete="current-password"
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={(event) => {
                      setCurrentPassword(event.target.value);
                      if (passwordError) setPasswordError("");
                    }}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowCurrentPassword((prev) => !prev)}
                    aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
                  >
                    {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="password-grid-2">
                <div className="form-field">
                  <label htmlFor="new-password" className="form-label">
                    New password
                  </label>
                  <div className="password-input-wrap">
                    <input
                      id="new-password"
                      type={showNewPassword ? "text" : "password"}
                      className="form-input"
                      autoComplete="new-password"
                      placeholder="At least 8 characters"
                      value={newPassword}
                      onChange={(event) => {
                        setNewPassword(event.target.value);
                        if (passwordError) setPasswordError("");
                      }}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                    >
                      {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="confirm-new-password" className="form-label">
                    Confirm new password
                  </label>
                  <div className="password-input-wrap">
                    <input
                      id="confirm-new-password"
                      type={showConfirmPassword ? "text" : "password"}
                      className="form-input"
                      autoComplete="new-password"
                      placeholder="Repeat new password"
                      value={confirmPassword}
                      onChange={(event) => {
                        setConfirmPassword(event.target.value);
                        if (passwordError) setPasswordError("");
                      }}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="settings-actions" style={{ marginTop: 4, paddingTop: 14 }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={savingPassword}
                >
                  {savingPassword ? "Updating..." : "Update password"}
                </button>
              </div>
            </form>
          </section>

          <section className="card settings-card danger-card">
            <div className="panel-header" style={{ marginBottom: 8 }}>
              <h2 className="panel-title danger-title">Delete account</h2>
            </div>
            <p className="danger-description">
              Permanently delete your StudyFlow account along with all tasks,
              notifications, and focus sessions. This action cannot be undone.
            </p>

            {!confirmDeleteOpen ? (
              <div className="settings-actions" style={{ marginTop: 14, paddingTop: 14 }}>
                <button
                  type="button"
                  className="btn btn-danger-soft"
                  onClick={() => {
                    setConfirmDeleteOpen(true);
                    setDeleteError("");
                    setDeletePassword("");
                  }}
                >
                  <Trash2 size={15} />
                  <span>Delete account</span>
                </button>
              </div>
            ) : (
              <form className="password-form" style={{ marginTop: 14 }} onSubmit={handleDeleteAccount} noValidate>
                {deleteError && (
                  <div className="alert alert-error" role="alert">
                    <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{deleteError}</span>
                  </div>
                )}

                <div className="form-field">
                  <label htmlFor="delete-account-password" className="form-label">
                    Confirm your password
                  </label>
                  <div className="password-input-wrap">
                    <input
                      id="delete-account-password"
                      type={showDeletePassword ? "text" : "password"}
                      className="form-input"
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={deletePassword}
                      onChange={(event) => {
                        setDeletePassword(event.target.value);
                        if (deleteError) setDeleteError("");
                      }}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowDeletePassword((prev) => !prev)}
                      aria-label={showDeletePassword ? "Hide password" : "Show password"}
                    >
                      {showDeletePassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="settings-actions" style={{ marginTop: 4, paddingTop: 14, gap: 10 }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={deletingAccount}
                    onClick={() => {
                      setConfirmDeleteOpen(false);
                      setDeletePassword("");
                      setDeleteError("");
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-danger"
                    disabled={deletingAccount}
                  >
                    {deletingAccount ? "Deleting..." : "Permanently delete"}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>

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
