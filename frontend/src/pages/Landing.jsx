import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckSquare,
  Timer,
} from "lucide-react";
import "../styles/Landing.css";

function Landing() {
  return (
    <div className="landing-page">
      {/* Crisp White Navbar */}
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <Link to="/" className="landing-brand">
            <span className="landing-brand-mark">
              <BookOpen size={18} strokeWidth={2.2} />
            </span>
            <span>StudyFlow</span>
          </Link>

          <nav className="landing-nav-links" aria-label="Primary">
            <a href="#features" className="landing-nav-link">
              Features
            </a>
            <a href="#how-it-works" className="landing-nav-link">
              How it works
            </a>
            <Link to="/register" className="landing-nav-link">
              Focus Studio
            </Link>
          </nav>

          <div className="landing-nav-actions">
            <Link to="/login" className="btn btn-nav-login">
              Log In
            </Link>
            <Link to="/register" className="btn btn-gold">
              Sign Up
            </Link>
          </div>
        </div>
      </header>

      {/* Clean Full-Bleed Editorial Hero */}
      <section className="landing-hero-band">
        <img
          src="/hero-student.jpg"
          alt="Focused student studying at a library desk"
          className="landing-hero-bg"
        />
        <div className="landing-hero-overlay" aria-hidden="true" />

        <div className="landing-hero-inner">
          <div className="landing-hero-copy fade-in">
            <h1 className="landing-hero-title">
              Make studying calm.
              <br />
              Finish with confidence.
            </h1>

            <p className="landing-hero-subtitle">
              Track exams, assignments, priorities, and recurring study habits
              in one quiet workspace built for focused students.
            </p>

            <div className="landing-hero-actions">
              <Link to="/register" className="btn btn-gold landing-hero-cta">
                <span>Get started free</span>
                <ArrowRight size={17} />
              </Link>
              <Link to="/login" className="btn landing-hero-secondary">
                Log In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="landing-section">
        <div className="landing-section-header">
          <div className="landing-eyebrow">Built for students</div>
          <h2 className="landing-section-title">
            Everything you need to stay in flow
          </h2>
          <p className="landing-section-sub">
            Simple, calm tools designed around how students actually plan their
            weeks and prepare for exams.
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
              Personal with priorities, filters, and recurring schedules.
            </p>
          </article>

          <article className="feature-card">
            <span
              className="feature-icon"
              style={{ backgroundColor: "#FBF3E2", color: "#A86B14" }}
            >
              <Timer size={22} />
            </span>
            <h3>Fullscreen Focus Studio</h3>
            <p>
              Block out distractions with a serene Pomodoro timer, short and
              long breaks, task pairing, and a gentle chime when time is up.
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
              Map deadlines across the month and receive automatic in-app
              reminders before anything slips through the cracks.
            </p>
          </article>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="landing-section" style={{ paddingTop: 12 }}>
        <div className="landing-section-header">
          <div className="landing-eyebrow">How it works</div>
          <h2 className="landing-section-title">
            Three quiet steps to a calmer semester
          </h2>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <span className="step-num tabular">01</span>
            <h3>Capture your week</h3>
            <p>
              Add coursework, goals, and optional reminders in seconds with our
              clean task composer.
            </p>
          </div>
          <div className="step-card">
            <span className="step-num tabular">02</span>
            <h3>Focus deeply</h3>
            <p>
              Launch fullscreen Focus Studio from your dashboard to study one
              task at a time.
            </p>
          </div>
          <div className="step-card">
            <span className="step-num tabular">03</span>
            <h3>Track real progress</h3>
            <p>
              Watch your completion ring climb and keep upcoming exams clearly
              visible on your calendar.
            </p>
          </div>
        </div>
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
            <Link to="/login">Log In</Link>
            <Link to="/register">Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
