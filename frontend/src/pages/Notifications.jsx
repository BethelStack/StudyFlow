import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Bell,
  BellOff,
  CheckCheck,
  ExternalLink,
  Trash2,
} from "lucide-react";
import { useToast } from "../context/ToastContext";
import { useNotifications } from "../context/NotificationsContext";
import {
  getErrorMessage,
  notificationsApi,
  tasksApi,
} from "../services/api";
import { formatRelativeTime } from "../utils/date";
import TaskModal from "../components/TaskModal";
import "../styles/Notifications.css";

function Notifications() {
  const toast = useToast();
  const { setUnreadCount } = useNotifications();

  const [tab, setTab] = useState("all");
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [viewingTask, setViewingTask] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      setError("");
      const { data } = await notificationsApi.list();
      const list = Array.isArray(data) ? data : [];
      setNotifications(list);
      setUnreadCount(list.filter((item) => !item.is_read).length);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load notifications."));
    } finally {
      setLoading(false);
    }
  }, [setUnreadCount]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const unreadItems = useMemo(
    () => notifications.filter((item) => !item.is_read),
    [notifications],
  );

  const visibleItems = tab === "unread" ? unreadItems : notifications;

  const handleMarkRead = async (notification) => {
    try {
      setBusyId(notification.id);
      await notificationsApi.markRead(notification.id);
      setNotifications((prev) => {
        const next = prev.map((item) =>
          item.id === notification.id ? { ...item, is_read: 1 } : item,
        );
        setUnreadCount(next.filter((item) => !item.is_read).length);
        return next;
      });
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not mark notification as read."));
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      setMarkingAll(true);
      await notificationsApi.markAllRead();
      setNotifications((prev) => prev.map((item) => ({ ...item, is_read: 1 })));
      setUnreadCount(0);
      toast.success("All notifications marked as read.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update notifications."));
    } finally {
      setMarkingAll(false);
    }
  };

  const handleDelete = async (notification) => {
    try {
      setBusyId(notification.id);
      await notificationsApi.remove(notification.id);
      setNotifications((prev) => {
        const next = prev.filter((item) => item.id !== notification.id);
        setUnreadCount(next.filter((item) => !item.is_read).length);
        return next;
      });
      toast.success("Notification removed.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete notification."));
    } finally {
      setBusyId(null);
    }
  };

  const handleOpenTask = async (notification) => {
    if (!notification.task_id) return;
    try {
      setBusyId(notification.id);
      const { data } = await tasksApi.get(notification.task_id);
      setViewingTask(data);
      setModalOpen(true);
      if (!notification.is_read) {
        await notificationsApi.markRead(notification.id);
        setNotifications((prev) => {
          const next = prev.map((item) =>
            item.id === notification.id ? { ...item, is_read: 1 } : item,
          );
          setUnreadCount(next.filter((item) => !item.is_read).length);
          return next;
        });
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "This task may have been deleted."));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">
            Stay on top of upcoming task reminders and updates.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          disabled={unreadItems.length === 0 || markingAll}
          onClick={handleMarkAllRead}
        >
          <CheckCheck size={16} />
          <span>{markingAll ? "Marking..." : "Mark all as read"}</span>
        </button>
      </div>

      <div className="notif-toolbar">
        <div className="notif-tabs" role="tablist" aria-label="Filter notifications">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "all"}
            className={`notif-tab ${tab === "all" ? "active" : ""}`}
            onClick={() => setTab("all")}
          >
            <span>All</span>
            <span className="notif-tab-count tabular">{notifications.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "unread"}
            className={`notif-tab ${tab === "unread" ? "active" : ""}`}
            onClick={() => setTab("unread")}
          >
            <span>Unread</span>
            <span className="notif-tab-count tabular">{unreadItems.length}</span>
          </button>
        </div>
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
          <span>Loading notifications...</span>
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">
            <BellOff size={22} />
          </div>
          <h3>
            {tab === "unread" ? "You're all caught up" : "No notifications yet"}
          </h3>
          <p>
            {tab === "unread"
              ? "Every reminder has been read."
              : "When StudyFlow sends reminders for due tasks, they'll show up right here."}
          </p>
        </div>
      ) : (
        <div className="notif-list">
          {visibleItems.map((item) => {
            const unread = !item.is_read;
            const busy = busyId === item.id;
            return (
              <article
                key={item.id}
                className={`notif-card ${unread ? "unread" : ""}`}
              >
                <span className="notif-icon-wrap">
                  <Bell size={17} />
                </span>

                <div className="notif-body">
                  <div className="notif-message">
                    {unread && <span className="unread-dot" aria-label="Unread" />}
                    <span>{item.message}</span>
                  </div>
                  <div className="notif-time">
                    {formatRelativeTime(item.created_at)}
                  </div>
                </div>

                <div className="notif-actions">
                  {item.task_id && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={busy}
                      onClick={() => handleOpenTask(item)}
                    >
                      <ExternalLink size={13} />
                      <span>View task</span>
                    </button>
                  )}

                  {unread && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={busy}
                      onClick={() => handleMarkRead(item)}
                    >
                      Mark read
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn-icon danger"
                    disabled={busy}
                    aria-label="Delete notification"
                    onClick={() => handleDelete(item)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        task={viewingTask}
        onSaved={() => {
          toast.success("Task updated.");
        }}
      />
    </div>
  );
}

export default Notifications;
