import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
} from "lucide-react";
import { useToast } from "../context/ToastContext";
import { fetchAllTasks, getErrorMessage, tasksApi } from "../services/api";
import {
  getCategoryStyle,
  getPriorityLabel,
} from "../utils/constants";
import {
  buildCalendarDays,
  formatFullDate,
  getTodayKey,
  normalizeDateKey,
} from "../utils/date";
import TaskModal from "../components/TaskModal";
import "../styles/Calendar.css";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function Calendar() {
  const toast = useToast();
  const today = new Date();
  const todayKey = getTodayKey();

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const loadTasks = useCallback(async () => {
    try {
      setError("");
      const data = await fetchAllTasks({ sort: "deadline" });
      setTasks(data);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load calendar tasks."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const calendarCells = useMemo(
    () => buildCalendarDays(viewYear, viewMonth),
    [viewYear, viewMonth],
  );

  const { tasksByDate, undatedTasks } = useMemo(() => {
    const map = {};
    const undated = [];
    for (const task of tasks) {
      const key = normalizeDateKey(task.due_date);
      if (!key) {
        undated.push(task);
      } else {
        if (!map[key]) map[key] = [];
        map[key].push(task);
      }
    }
    return { tasksByDate: map, undatedTasks: undated };
  }, [tasks]);

  const selectedTasks = tasksByDate[selectedKey] || [];
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedKey(getTodayKey());
  };

  const handleToggleComplete = async (task) => {
    const nextStatus = task.status === "completed" ? "pending" : "completed";
    try {
      setTogglingId(task.id);
      const { data } = await tasksApi.update(task.id, {
        title: task.title,
        description: task.description || null,
        category: task.category,
        priority: task.priority,
        status: nextStatus,
        due_date: normalizeDateKey(task.due_date) || null,
        is_recurring: Boolean(task.is_recurring),
        recurrence_interval: task.is_recurring ? task.recurrence_interval : null,
      });

      if (data?.nextOccurrenceId) {
        toast.success("Completed! Next recurring task has been scheduled.");
      } else {
        toast.success(
          nextStatus === "completed" ? "Task completed!" : "Task reopened.",
        );
      }
      await loadTasks();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update task."));
    } finally {
      setTogglingId(null);
    }
  };

  const handleSaved = ({ isEditing, response }) => {
    if (isEditing) {
      toast.success(
        response?.nextOccurrenceId
          ? "Task updated! Next recurring task scheduled."
          : "Task updated.",
      );
    } else {
      toast.success("Task added to calendar!");
    }
    loadTasks();
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Calendar</h1>
          <p className="page-subtitle">
            Visualize deadlines across the month and plan your study days.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditingTask(null);
            setModalOpen(true);
          }}
        >
          <Plus size={17} />
          <span>Add task</span>
        </button>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 18 }} role="alert">
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="page-loader">
          <div className="spinner" />
          <span>Loading calendar...</span>
        </div>
      ) : (
        <>
          <div className="calendar-layout">
            <section className="card calendar-card">
              <div className="calendar-header">
                <h2 className="calendar-month-title">{monthLabel}</h2>
                <div className="calendar-nav">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={goToday}
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    className="btn-icon"
                    onClick={goPrevMonth}
                    aria-label="Previous month"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="btn-icon"
                    onClick={goNextMonth}
                    aria-label="Next month"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>

              <div className="calendar-weekdays">
                {WEEKDAYS.map((day) => (
                  <div key={day} className="calendar-weekday">
                    {day}
                  </div>
                ))}
              </div>

              <div className="calendar-grid">
                {calendarCells.map((cell) => {
                  const dayTasks = tasksByDate[cell.key] || [];
                  const isToday = cell.key === todayKey;
                  const isSelected = cell.key === selectedKey;

                  return (
                    <button
                      key={cell.key}
                      type="button"
                      className={`calendar-day ${!cell.inMonth ? "outside" : ""} ${isToday ? "today" : ""} ${isSelected ? "selected" : ""}`}
                      onClick={() => setSelectedKey(cell.key)}
                    >
                      <span className="calendar-day-num tabular">
                        {cell.date.getDate()}
                      </span>
                      <div className="calendar-events">
                        {dayTasks.slice(0, 2).map((task) => (
                          <span
                            key={task.id}
                            className={`calendar-pill ${task.status === "completed" ? "completed" : task.priority}`}
                            title={task.title}
                          >
                            {task.title}
                          </span>
                        ))}
                        {dayTasks.length > 2 && (
                          <span className="calendar-more tabular">
                            +{dayTasks.length - 2} more
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <aside className="card agenda-card">
              <div className="panel-header" style={{ marginBottom: 4 }}>
                <div>
                  <h2 className="agenda-date-title">{formatFullDate(selectedKey)}</h2>
                  <p className="agenda-date-sub tabular">
                    {selectedTasks.length}{" "}
                    {selectedTasks.length === 1 ? "task" : "tasks"} due
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setEditingTask(null);
                    setModalOpen(true);
                  }}
                >
                  <Plus size={14} />
                  <span>Add</span>
                </button>
              </div>

              {selectedTasks.length === 0 ? (
                <div className="empty-state" style={{ padding: "28px 12px" }}>
                  <div className="empty-state-icon">
                    <CalendarDays size={20} />
                  </div>
                  <h3>No deadlines on this day</h3>
                  <p>Enjoy the breathing room or schedule a study session.</p>
                </div>
              ) : (
                <div className="agenda-list">
                  {selectedTasks.map((task) => {
                    const done = task.status === "completed";
                    const catStyle = getCategoryStyle(task.category);
                    return (
                      <div key={task.id} className="agenda-item">
                        <button
                          type="button"
                          className={`check-circle ${done ? "done" : ""}`}
                          disabled={togglingId === task.id}
                          onClick={() => handleToggleComplete(task)}
                          aria-label={
                            done
                              ? `Mark "${task.title}" as pending`
                              : `Mark "${task.title}" as completed`
                          }
                        >
                          <Check size={13} strokeWidth={3} />
                        </button>
                        <div className="agenda-item-body">
                          <div className={`agenda-item-title ${done ? "completed" : ""}`}>
                            {task.title}
                          </div>
                          <div className="agenda-item-meta">
                            <span
                              className="badge"
                              style={{ backgroundColor: catStyle.bg, color: catStyle.color }}
                            >
                              {task.category}
                            </span>
                            <span className={`badge badge-${task.priority}`}>
                              {getPriorityLabel(task.priority)}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn-icon"
                          aria-label={`Edit "${task.title}"`}
                          onClick={() => {
                            setEditingTask(task);
                            setModalOpen(true);
                          }}
                        >
                          <Pencil size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </aside>
          </div>

          {undatedTasks.length > 0 && (
            <section className="card undated-section">
              <div className="panel-header" style={{ marginBottom: 12 }}>
                <h2 className="panel-title">
                  Unscheduled tasks ({undatedTasks.length})
                </h2>
              </div>
              <div className="agenda-list" style={{ marginTop: 0 }}>
                {undatedTasks.slice(0, 8).map((task) => (
                  <div key={task.id} className="agenda-item">
                    <div className="agenda-item-body">
                      <div
                        className={`agenda-item-title ${task.status === "completed" ? "completed" : ""}`}
                      >
                        {task.title}
                      </div>
                      <div className="agenda-item-meta">
                        <span className="badge badge-neutral">{task.category}</span>
                        <span className={`badge badge-${task.priority}`}>
                          {getPriorityLabel(task.priority)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setEditingTask(task);
                        setModalOpen(true);
                      }}
                    >
                      Set date
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        task={editingTask}
        defaultDueDate={selectedKey}
        onSaved={handleSaved}
      />
    </div>
  );
}

export default Calendar;
