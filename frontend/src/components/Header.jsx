import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Bell, LogOut, Menu, Search, Settings } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationsContext";

function getInitials(name) {
  if (!name) return "S";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function Header({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/tasks?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/tasks");
    }
  };

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="app-header">
      <button
        type="button"
        className="btn-icon header-menu-btn"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
      >
        <Menu size={20} />
      </button>

      <form className="header-search" onSubmit={handleSearch} role="search">
        <Search size={16} className="header-search-icon" />
        <input
          type="text"
          className="header-search-input"
          placeholder="Search tasks and press Enter..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search tasks"
        />
      </form>

      <div className="header-actions">
        <NavLink
          to="/notifications"
          className={({ isActive }) => `header-bell ${isActive ? "active" : ""}`}
          aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="header-bell-badge tabular">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </NavLink>

        <div className="header-profile-wrap" ref={dropdownRef}>
          <button
            type="button"
            className="header-profile-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
          >
            <span className="avatar" style={{ width: 30, height: 30, fontSize: 12 }}>
              {getInitials(user?.name)}
            </span>
            <span className="header-profile-name">
              {user?.name?.split(" ")[0] || "Account"}
            </span>
          </button>

          {menuOpen && (
            <div className="profile-dropdown" role="menu">
              <div className="profile-dropdown-header">
                <div className="profile-dropdown-name">{user?.name || "Student"}</div>
                <div className="profile-dropdown-email">{user?.email || ""}</div>
              </div>
              <button
                type="button"
                className="profile-dropdown-item"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/settings");
                }}
              >
                <Settings size={15} />
                <span>Settings & Profile</span>
              </button>
              <button
                type="button"
                className="profile-dropdown-item danger"
                role="menuitem"
                onClick={handleLogout}
              >
                <LogOut size={15} />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
