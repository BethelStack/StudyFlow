import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  CheckSquare,
  Sparkles,
  Timer,
} from "lucide-react";
import "../styles/Landing.css";

function Landing() {
  return (
    <div className="landing-page">
      {/* Top Navigation */}
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <Link to="/" className="landing-brand">
            <span className="landing-brand-mark">
              <BookOpen size={18} strokeWidth={2.2} />
            </span>
            <span>StudyFlow</span>
          </Link>

          <nav className="landing-nav-links" aria-label="Landing navigation">
            <a href="#features" className="landing-nav-link">
              Features
            </a>
            <a href="#how-it-works" className="landing-nav-link">
              How it works
            </a>
          </nav>

          <div className="landing-nav-actions">
            <Link to="/login" className="btn btn-ghost btn-sm">
              Sign in
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm">
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="landing-hero-copy fade-in">
          <div className="landing-pill">
            <Sparkles size={13} />
            <span>A calmer workspace for students</span>
          </div>

          <h1 className="landing-hero-title">
            Organize your semester.{" "}
            <span className="landing-hero-accent">Find your flow.</span>
          </h1>

          <p className="landing-hero-subtitle">
            Plan coursework, run distraction-free Pomodoro focus sessions, track
            monthly deadlines, and get timely reminders — all in one quiet,
            beautifully designed space.
          </p>

          <div className="landing-hero-actions">
            <Link to="/register" className="btn btn-primary landing-cta-btn">
              <span>Get started free</span>
              <ArrowRight size={17} />
            </Link>
            <Link to="/login" className="btn btn-secondary landing-cta-btn">
              Sign in
            </Link>
          </div>

          <div className="landing-trust-row">
            <span className="landing-trust-item">
              <CheckCircle2 size={15} color="var(--primary)" />
              Free for students
            </span>
            <span className="landing-trust-item">
              <CheckCircle2 size={15} color="var(--primary)" />
              Focus timer built in
            </span>
            <span className="landing-trust-item">
              <CheckCircle2 size={15} color="var(--primary)" />
              Smart recurring tasks
            </span>
          </div>
        </div>

        {/* Visual Product Preview */}
        <div className="landing-preview-wrap fade-in" aria-hidden="true">
          <div className="preview-window">
            <div className="preview-topbar">
              <span className="preview-dot" />
              <span className="preview-dot" />
              <span className="preview-dot" />
            </div>

            <div className="preview-body">
              <div className="preview-hero-card">
                <div>
                  <div className="preview-hero-label">Today&apos;s workspace</div>
                  <div className="preview-hero-heading">Stay steady &amp; focused</div>
                  <div className="preview-hero-sub">3 sessions completed today</div>
                </div>
                <div className="preview-ring">
                  <div className="preview-ring-inner tabular">78%</div>
                </div>
              </div>

              <div className="preview-mini-grid">
                <div className="preview-mini-card">
                  <span className="preview-mini-title">
                    <Timer size={13} color="var(--primary)" />
                    Focus Studio
                  </span>
                  <span className="preview-mini-clock tabular">25:00</span>
                  <span className="preview-mini-sub">Deep focus ready</span>
                </div>

                <div className="preview-mini-card">
                  <span className="preview-mini-title">
                    <CalendarDays size={13} color="#3A6085" />
                    Deadlines
                  </span>
                  <span className="preview-mini-clock tabular" style={{ color: "#3A6085" }}>
                    Dec 29
                  </span>
                  <span className="preview-mini-sub">Next exam review</span>
                </div>
              </div>

              <div className="preview-task-list">
                <div className="preview-task-row">
                  <span className="preview-check done">
                    <Check size={10} strokeWidth={3} />
                  </span>
                  <span className="preview-task-done">Summarize lecture notes</span>
                  <span
                    className="preview-task-tag"
                    style={{ backgroundColor: "#E6F0EC", color: "#2F6F5E" }}
                  >
                    Learning
                  </span>
                </div>

                <div className="preview-task-row">
                  <span className="preview-check" />
                  <span>Computer networks lab report</span>
                  <span
                    className="preview-task-tag"
                    style={{ backgroundColor: "#FBEAE9", color: "#B83B36" }}
                  >
                    High
                  </span>
                </div>

                <div className="preview-task-row">
                  <span className="preview-check" />
                  <span>Weekly study goal review</span>
                  <span
                    className="preview-task-tag"
                    style={{ backgroundColor: "#F4ECF1", color: "#7B4B6A" }}
                  >
                    Goals
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="preview-float-badge">
            <span className="preview-float-icon">
              <Bell size={16} />
            </span>
            <div>
              <div className="preview-float-title">Smart reminder</div>
              <div className="preview-float-sub">Lab report due tomorrow</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="landing-section">
        <div className="landing-section-header">
          <div className="landing-eyebrow">Everything you need</div>
          <h2 className="landing-section-title">
            Designed to keep studying simple
          </h2>
          <p className="landing-section-sub">
            No noisy dashboards or cluttered menus — just the essential tools
            that help you plan clearly and finish what matters.
          </p>
        </div>

        <div className="features-grid">
          <article className="feature-card">
            <span
              className="feature-icon"
              style={{ backgroundColor: "#E6F0EC", color: "#2F6F5E" }}
            >
              <CheckSquare size={22} />
            </span>
            <h3>Smart Task Board</h3>
            <p>
              Organize tasks across University, Learning, Goals, Daily Life, and
              Personal. Filter by priority, track status, and auto-schedule
              recurring routines.
            </p>
          </article>

          <article className="feature-card">
            <span
              className="feature-icon"
              style={{ backgroundColor: "#FBF3E2", color: "#A86B14" }}
            >
              <Timer size={22} />
            </span>
            <h3>Distraction-Free Focus</h3>
            <p>
              Step into fullscreen Focus Studio with a built-in Pomodoro timer,
              break intervals, task pairing, and a gentle chime when your
              session ends.
            </p>
          </article>

          <article className="feature-card">
            <span
              className="feature-icon"
              style={{ backgroundColor: "#EBF1F6", color: "#3A6085" }}
            >
              <CalendarDays size={22} />
            </span>
            <h3>Calendar &amp; Reminders</h3>
            <p>
              Visualize every deadline across the month, plan unscheduled work,
              and receive automatic in-app reminder notifications right on time.
            </p>
          </article>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="landing-section">
        <div className="landing-section-header">
          <div className="landing-eyebrow">How it works</div>
          <h2 className="landing-section-title">
            From scattered deadlines to steady rhythm
          </h2>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <span className="step-num tabular">01</span>
            <h3>Add your priorities</h3>
            <p>
              Capture assignments, study goals, and recurring habits with clear
              due dates and optional reminder alerts.
            </p>
          </div>

          <div className="step-card">
            <span className="step-num tabular">02</span>
            <h3>Start Focus Studio</h3>
            <p>
              Hide the noise and enter fullscreen Pomodoro mode to study with
              calm, undivided attention.
            </p>
          </div>

          <div className="step-card">
            <span className="step-num tabular">03</span>
            <h3>Track your progress</h3>
            <p>
              Check off tasks, watch your completion ring climb, and stay ahead
              of every week with confidence.
            </p>
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="landing-cta-banner">
        <h2>Ready for a calmer way to study?</h2>
        <p>
          Create your free StudyFlow account in seconds and organize your next
          week with clarity.
        </p>
        <Link to="/register" className="btn btn-hero-primary landing-cta-btn">
          <span>Create your free account</span>
          <ArrowRight size={17} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <Link to="/" className="landing-brand" style={{ fontSize: 16 }}>
            <span
              className="landing-brand-mark"
              style={{ width: 28, height: 28, borderRadius: 8 }}
            >
              <BookOpen size={14} strokeWidth={2.2} />
            </span>
            <span>StudyFlow</span>
          </Link>

          <div className="landing-footer-links">
            <Link to="/login">Sign in</Link>
            <Link to="/register">Create account</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
