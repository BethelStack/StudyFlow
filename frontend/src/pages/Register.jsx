import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Eye,
  EyeOff,
  Repeat,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../services/api";
import "../styles/Auth.css";

function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [name, setName] = useState("");
  const [email, setEmail] = useState(() => searchParams.get("email") || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError("Please enter your name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setSubmitting(true);
      const result = await register(trimmedName, trimmedEmail, password);
      if (result.autoLoggedIn) {
        toast.success("Account created! Welcome to StudyFlow.");
        navigate("/", { replace: true });
      } else {
        toast.success("Account created! Please sign in.");
        navigate("/login", { replace: true });
      }
    } catch (err) {
      setError(getErrorMessage(err, "Could not create your account."));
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
          <h1>Build a study rhythm that sticks.</h1>
          <p>
            Create your free StudyFlow account to keep lectures, assignments,
            goals, and daily routines neatly organized.
          </p>

          <div className="auth-features">
            <div className="auth-feature">
              <span className="auth-feature-icon">
                <CheckCircle2 size={17} />
              </span>
              <span>Separate University, Learning, Goals, and Personal tasks</span>
            </div>
            <div className="auth-feature">
              <span className="auth-feature-icon">
                <Repeat size={17} />
              </span>
              <span>Auto-schedule daily, weekly, or monthly study habits</span>
            </div>
            <div className="auth-feature">
              <span className="auth-feature-icon">
                <CalendarDays size={17} />
              </span>
              <span>Plan ahead with a clean monthly deadline calendar</span>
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

          <h2>Create account</h2>
          <p className="auth-card-subtitle">
            Start organizing your classes and tasks in under a minute.
          </p>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {error && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-field">
              <label htmlFor="register-name" className="form-label">
                Full name
              </label>
              <input
                id="register-name"
                type="text"
                className="form-input"
                placeholder="Bethel Tesfaye"
                autoComplete="name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (error) setError("");
                }}
                autoFocus
              />
            </div>

            <div className="form-field">
              <label htmlFor="register-email" className="form-label">
                Email address
              </label>
              <input
                id="register-email"
                type="email"
                className="form-input"
                placeholder="you@university.edu"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (error) setError("");
                }}
              />
            </div>

            <div className="form-field">
              <label htmlFor="register-password" className="form-label">
                Password
              </label>
              <div className="password-input-wrap">
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  className="form-input"
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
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

            <div className="form-field">
              <label htmlFor="register-confirm" className="form-label">
                Confirm password
              </label>
              <input
                id="register-confirm"
                type={showPassword ? "text" : "password"}
                className="form-input"
                placeholder="Repeat your password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  if (error) setError("");
                }}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner spinner-sm" />
                  <span>Creating account...</span>
                </>
              ) : (
                "Create account"
              )}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </div>
  );
}

export default Register;
