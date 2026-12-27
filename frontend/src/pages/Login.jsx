import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../services/api";
import "../styles/Auth.css";

function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from?.pathname || "/";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    try {
      setSubmitting(true);
      const data = await login(email.trim(), password);
      toast.success(`Welcome back, ${data.user.name.split(" ")[0]}!`);
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Invalid email or password."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-showcase">
        <Link to="/" className="auth-brand">
          <span className="auth-brand-mark">
            <BookOpen size={20} strokeWidth={2.2} />
          </span>
          <span>StudyFlow</span>
        </Link>

        <div className="auth-hero">
          <h1>Calm focus for every deadline.</h1>
          <p>
            Organize coursework, daily habits, and personal goals in one quiet
            workspace designed around how students actually plan their week.
          </p>

          <div className="auth-features">
            <div className="auth-feature">
              <span className="auth-feature-icon">
                <CheckCircle2 size={17} />
              </span>
              <span>Track priorities, progress, and recurring tasks</span>
            </div>
            <div className="auth-feature">
              <span className="auth-feature-icon">
                <CalendarDays size={17} />
              </span>
              <span>See your entire month of deadlines at a glance</span>
            </div>
            <div className="auth-feature">
              <span className="auth-feature-icon">
                <Bell size={17} />
              </span>
              <span>Stay ahead with automated reminder notifications</span>
            </div>
          </div>
        </div>

        <div className="auth-showcase-footer">
          StudyFlow — Student Task & Study Planner
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <Link to="/" className="auth-mobile-brand">
            <span className="sidebar-brand-mark">
              <BookOpen size={18} strokeWidth={2.2} />
            </span>
            <span>StudyFlow</span>
          </Link>

          <Link to="/" className="auth-back-link">
            <ArrowLeft size={14} />
            <span>Back to home</span>
          </Link>

          <h2>Sign in</h2>
          <p className="auth-card-subtitle">
            Enter your account details to open your workspace.
          </p>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {error && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-field">
              <label htmlFor="login-email" className="form-label">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                className="form-input"
                placeholder="you@university.edu"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (error) setError("");
                }}
                autoFocus
              />
            </div>

            <div className="form-field">
              <label htmlFor="login-password" className="form-label">
                Password
              </label>
              <div className="password-input-wrap">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  className="form-input"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (error) setError("");
                  }}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner spinner-sm" />
                  <span>Signing in...</span>
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <p className="auth-switch">
            Don&apos;t have an account? <Link to="/register">Create one</Link>
          </p>
        </div>
      </section>
    </div>
  );
}

export default Login;
