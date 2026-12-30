import { NavLink, useNavigate } from "react-router-dom";
import {
  Bell,
  BookOpen,
  CalendarDays,
  CheckSquare,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationsContext";
import Avatar from "./Avatar";

function Sidebar({ isOpen, onClose, isCollapsed = false, onToggleCollapse }) {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onClose?.();
    navigate("/", { replace: true });
  };

  const navItems = [
    { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/tasks", label: "My Tasks", icon: CheckSquare },
    { to: "/calendar", label: "Calendar", icon: CalendarDays },
    {
      to: "/notifications",
      label: "Notifications",
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : null,
    },
  ];

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`sidebar ${isOpen ? "open" : ""} ${isCollapsed ? "collapsed" : ""}`}
      >
        <div className="sidebar-brand">
          <div className="sidebar-brand-group">
            <span className="sidebar-brand-mark">
              <BookOpen size={18} strokeWidth={2.2} />
            </span>
            <span className="sidebar-brand-text">StudyFlow</span>
          </div>

          <button
            type="button"
            className="btn-icon sidebar-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <PanelLeftOpen size={17} />
            ) : (
              <PanelLeftClose size={17} />
            )}
          </button>

          <button
            type="button"
            className="btn-icon sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <div className="sidebar-section-label">Workspace</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                title={isCollapsed ? item.label : undefined}
                aria-label={item.label}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={18} className="sidebar-link-icon" />
                <span className="sidebar-link-text">{item.label}</span>
                {item.badge !== null && item.badge !== undefined && (
                  <span className="sidebar-badge tabular">
                    {item.badge > 99 ? "99+" : item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}

          <div className="sidebar-section-label">Account</div>
          <NavLink
            to="/settings"
            onClick={onClose}
            title={isCollapsed ? "Settings" : undefined}
            aria-label="Settings"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <Settings size={18} className="sidebar-link-icon" />
            <span className="sidebar-link-text">Settings</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          {user && (
            <div
              className="sidebar-user"
              title={isCollapsed ? `${user.name} (${user.email})` : undefined}
            >
              <Avatar user={user} />
              <div className="sidebar-user-meta">
                <div className="sidebar-user-name">{user.name}</div>
                <div className="sidebar-user-email">{user.email}</div>
              </div>
            </div>
          )}
          <button
            type="button"
            className="sidebar-link sidebar-logout"
            onClick={handleLogout}
            title={isCollapsed ? "Sign out" : undefined}
            aria-label="Sign out"
          >
            <LogOut size={18} className="sidebar-link-icon" />
            <span className="sidebar-link-text">Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
