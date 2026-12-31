import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Sparkles, Timer, X } from "lucide-react";
import { useToast } from "../context/ToastContext";
import { focusApi } from "../services/api";
import { getTodayKey } from "../utils/date";

const MODES = [
  { key: "focus", label: "Focus", minutes: 25 },
  { key: "short", label: "Short break", minutes: 5 },
  { key: "long", label: "Long break", minutes: 15 },
];

const SESSIONS_KEY_PREFIX = "studyflow_focus_sessions_";

function readTodaySessions() {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY_PREFIX + getTodayKey());
    return raw ? Math.max(0, Number(raw) || 0) : 0;
  } catch {
    return 0;
  }
}

function saveTodaySessions(count) {
  try {
    localStorage.setItem(SESSIONS_KEY_PREFIX + getTodayKey(), String(count));
  } catch {
    // Ignore storage errors
  }
}

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.1);
  } catch {
    // Audio playback is optional
  }
}

function formatClock(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function FocusTimer({ activeTasks = [], onExit }) {
  const toast = useToast();
  const [modeKey, setModeKey] = useState("focus");
  const mode = useMemo(
    () => MODES.find((item) => item.key === modeKey) || MODES[0],
    [modeKey],
  );

  const [secondsLeft, setSecondsLeft] = useState(mode.minutes * 60);
  const [running, setRunning] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState("");
  const [sessionsToday, setSessionsToday] = useState(readTodaySessions);

  const timerRef = useRef(null);
  const selectedTaskIdRef = useRef(selectedTaskId);

  useEffect(() => {
    selectedTaskIdRef.current = selectedTaskId;
  }, [selectedTaskId]);

  useEffect(() => {
    let cancelled = false;
    focusApi
      .summary()
      .then(({ data }) => {
        if (!cancelled && typeof data?.todayCount === "number") {
          setSessionsToday(data.todayCount);
          saveTodaySessions(data.todayCount);
        }
      })
      .catch(() => {
        // Fallback silently to localStorage count
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleEsc = (event) => {
      if (event.key === "Escape" && onExit) {
        onExit();
      }
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [onExit]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    if (!running) {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    timerRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
          setRunning(false);
          playGentleChime();

          if (modeKey === "focus") {
            setSessionsToday((count) => {
              const next = count + 1;
              saveTodaySessions(next);
              return next;
            });
            focusApi
              .record({
                task_id: selectedTaskIdRef.current ? Number(selectedTaskIdRef.current) : null,
                mode: "focus",
                duration_minutes: mode.minutes,
              })
              .catch(() => {
                // Local count already updated
              });
            toast.success("Focus session complete! Take a short breather.");
          } else {
            toast.info("Break is over — ready to jump back into StudyFlow?");
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [running, modeKey, mode.minutes, toast]);

  const switchMode = (nextKey) => {
    const nextMode = MODES.find((item) => item.key === nextKey) || MODES[0];
    setRunning(false);
    setModeKey(nextKey);
    setSecondsLeft(nextMode.minutes * 60);
  };

  const resetTimer = () => {
    setRunning(false);
    setSecondsLeft(mode.minutes * 60);
  };

  const toggleRun = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(mode.minutes * 60);
    }
    setRunning((prev) => !prev);
  };

  const totalSeconds = mode.minutes * 60;
  const progress = (totalSeconds - secondsLeft) / totalSeconds;
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.min(1, Math.max(0, progress)));

  const selectedTask = activeTasks.find(
    (task) => String(task.id) === String(selectedTaskId),
  );

  return (
    <div
      className="focus-fullscreen"
      role="dialog"
      aria-modal="true"
      aria-label="Focus Studio"
    >
      <div className="focus-topbar">
        <span className="focus-sessions-pill tabular">
          <Sparkles size={12} />
          {sessionsToday} {sessionsToday === 1 ? "session" : "sessions"} today
        </span>

        <button
          type="button"
          className="focus-close-btn"
          onClick={onExit}
          aria-label="Close Focus Studio"
          title="Close Focus Studio (Esc)"
        >
          <X size={20} strokeWidth={2.2} />
        </button>
      </div>

      <div className="focus-stage">
        <div className="card focus-card">
          <div className="focus-header-centered">
            <span className="focus-title-icon">
              <Timer size={18} />
            </span>
            <h1 className="focus-title">Focus Studio</h1>
            <p className="focus-subtitle">
              Zero distractions. Just one calm session at a time.
            </p>
          </div>

          <div className="focus-modes" role="tablist" aria-label="Timer modes">
            {MODES.map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={modeKey === item.key}
                className={`focus-mode-btn ${modeKey === item.key ? "active" : ""}`}
                onClick={() => switchMode(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="focus-ring-wrap">
            <svg className="focus-ring" viewBox="0 0 216 216" aria-hidden="true">
              <circle className="focus-ring-track" cx="108" cy="108" r={radius} />
              <circle
                className={`focus-ring-progress ${modeKey !== "focus" ? "break" : ""}`}
                cx="108"
                cy="108"
                r={radius}
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="focus-ring-center">
              <span className="focus-clock tabular">{formatClock(secondsLeft)}</span>
              <span className="focus-clock-label">
                {running
                  ? modeKey === "focus"
                    ? "Deep focus"
                    : "Recharging"
                  : secondsLeft === 0
                    ? "Completed"
                    : "Ready"}
              </span>
            </div>
          </div>

          {activeTasks.length > 0 && modeKey === "focus" && (
            <div className="focus-task-picker">
              <select
                className="form-select"
                aria-label="Choose a task to focus on"
                value={selectedTaskId}
                onChange={(event) => setSelectedTaskId(event.target.value)}
              >
                <option value="">Choose a task to focus on (optional)</option>
                {activeTasks.slice(0, 12).map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.title}
                  </option>
                ))}
              </select>
              {selectedTask && (
                <div className="focus-active-label">
                  Currently focusing on <strong>{selectedTask.title}</strong>
                </div>
              )}
            </div>
          )}

          <div className="focus-controls">
            <button
              type="button"
              className="btn btn-primary focus-main-btn"
              onClick={toggleRun}
            >
              {running ? <Pause size={17} /> : <Play size={17} />}
              <span>
                {running ? "Pause" : secondsLeft === 0 ? "Restart" : "Start session"}
              </span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={resetTimer}
              aria-label="Reset timer"
            >
              <RotateCcw size={15} />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FocusTimer;
