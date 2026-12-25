import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  CalendarDays,
  CheckSquare,
  ChevronRight,
  Timer,
} from "lucide-react";
import "../styles/Landing.css";

const POPULAR_SPACES = [
  { label: "University coursework", to: "/register" },
  { label: "Self-paced learning", to: "/register" },
  { label: "Semester goals", to: "/register" },
  { label: "Daily life routines", to: "/register" },
  { label: "Personal projects", to: "/register" },
  { label: "Focus Studio timer", to: "/register" },
  { label: "Study Calendar", to: "/register" },
  { label: "Smart reminders", to: "/register" },
];

const GOALS = [
  {
    key: "deadlines",
    label: "Stay ahead of deadlines",
    subtitle:
      "Track exams, assignments, priorities, and recurring study habits in one quiet workspace.",
  },
  {
    key: "focus",
    label: "Run focus sessions",
    subtitle:
      "Step into fullscreen Pomodoro Focus Studio to study deeply without tabs, noise, or distractions.",
  },
  {
    key: "habits",
    label: "Build study habits",
    subtitle:
      "Auto-schedule daily, weekly, and monthly tasks so consistent routines happen effortlessly.",
  },
  {
    key: "exams",
    label: "Ace your exams",
    subtitle:
      "See every upcoming test on your monthly calendar and receive gentle reminders before due dates.",
  },
  {
    key: "balance",
    label: "Balance life & school",
    subtitle:
      "Keep classes, personal goals, and daily life organized side by side with total clarity.",
  },
];

function Landing() {
  const navigate = useNavigate();
  const [selectedGoalKey, setSelectedGoalKey] = useState("deadlines");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");

  const activeGoal =
    GOALS.find((item) => item.key === selectedGoalKey) || GOALS[0];

  const handleExplorerChange = (event) => {
    if (event.target.value) {
      navigate("/register");
    }
  };

  const handleQuickStart = (event) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (trimmed) {
      navigate(`/register?email=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/register");
    }
  };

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

      {/* Full-Bleed Editorial Hero */}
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

            <p className="landing-hero-subtitle">{activeGoal.subtitle}</p>

            <div className="landing-hero-explorer">
              <label htmlFor="hero-goal-select" className="landing-explorer-label">
                Explore StudyFlow
              </label>
              <select
                id="hero-goal-select"
                className="landing-explorer-select"
                defaultValue=""
                onChange={handleExplorerChange}
              >
                <option value="" disabled>
                  What would you like to organize?
                </option>
                <option value="university">University classes &amp; labs</option>
                <option value="exams">Upcoming exams &amp; revisions</option>
                <option value="focus">Deep focus Pomodoro sessions</option>
                <option value="goals">Semester goals &amp; habits</option>
              </select>
            </div>
          </div>

          <aside className="hero-spaces-card fade-in" aria-label="Popular spaces">
            <div className="hero-spaces-title">What you can organize</div>
            <div className="hero-spaces-list">
              {POPULAR_SPACES.map((item) => (
                <Link key={item.label} to={item.to} className="hero-space-link">
                  <span>{item.label}</span>
                  <ChevronRight size={15} />
                </Link>
              ))}
            </div>
          </aside>
        </div>

        <div className="hero-goals-strip" role="tablist" aria-label="Study goals">
          {GOALS.map((goal) => (
            <button
              key={goal.key}
              type="button"
              role="tab"
              aria-selected={selectedGoalKey === goal.key}
              className={`hero-goal-pill ${selectedGoalKey === goal.key ? "active" : ""}`}
              onClick={() => setSelectedGoalKey(goal.key)}
            >
              {goal.label}
            </button>
          ))}
        </div>
      </section>

      {/* Slim Quick-Signup Strip */}
      <section className="quick-signup-bar" aria-label="Quick account creation">
        <form className="quick-signup-form" onSubmit={handleQuickStart}>
          <input
            type="email"
            className="quick-input"
            placeholder="Email address"
            aria-label="Email address"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <select
            className="quick-select"
            aria-label="What best describes you"
            value={role}
            onChange={(event) => setRole(event.target.value)}
          >
            <option value="">What best describes you?</option>
            <option value="university">University student</option>
            <option value="highschool">High school student</option>
            <option value="selflearner">Self-learner</option>
            <option value="researcher">Graduate / researcher</option>
          </select>
          <button type="submit" className="btn btn-gold quick-submit">
            Create an account
          </button>
        </form>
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
