
import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Search,
  Bell,
  Moon,
  Sun,
  Menu,
  ChevronRight,
  ArrowLeftRight,
  ShieldAlert,
  LogOut,
  ChevronDown,
  KeyRound,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { canAccess, getRole, scopeLabel, SCREENS } from "../../config/roles";

import { initialOverviewData } from "../../data/overviewData";

const pageNames = {
  "/": "National Overview",
  "/inventory-map": "National Overview",
  "/stock-levels": "Warehouse Detail",
  "/shipments": "Transfers",
  "/recommendations": "Transfers",
  "/anomaly-alerts": "Potential Hoarding Alerts",
  "/reports": "Reports & History",
  "/settings": "Configuration",
};

function getInitialTheme() {
  try {
    return localStorage.getItem("nexusflow-theme") ===
      "light"
      ? "light"
      : "dark";
  } catch {
    return "dark";
  }
}

export default function Topbar({
  search = "",
  onSearchChange = () => {},
  onMenuClick = () => {},
}) {
  const [theme, setTheme] = useState(getInitialTheme);
  const [notificationsOpen, setNotificationsOpen] =
    useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const role = user?.role || "";
  const roleInfo = getRole(role);
  const initials = (user?.name || "NF")
    .split(" ")
    .map(n => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const location = useLocation();
  const navigate = useNavigate();

  const currentPage =
    pageNames[location.pathname] || "Dashboard";

  // Apply the theme to the ENTIRE application.
  useEffect(() => {
    const root = document.documentElement;

    root.setAttribute("data-theme", theme);

    // Keep compatibility with existing Tailwind dark classes.
    root.classList.toggle("dark", theme === "dark");

    try {
      localStorage.setItem("nexusflow-theme", theme);
    } catch {
      // Local storage may be unavailable.
    }
  }, [theme]);

  useEffect(() => {
    setNotificationsOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen && !notificationsOpen) return undefined;
    const close = e => {
      if (!e.target.closest?.(".nf-shell-user-wrap, .nf-shell-notification-wrap")) {
        setMenuOpen(false);
        setNotificationsOpen(false);
      }
    };
    const esc = e => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [menuOpen, notificationsOpen]);

  const signOut = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const toggleTheme = () =>
    setTheme(current =>
      current === "dark" ? "light" : "dark"
    );

  const showTransfers = canAccess(role, "transfers");
  const showAlerts = canAccess(role, "alerts");
  const pending = showTransfers ? initialOverviewData.pendingTransfers : 0;
  const alerts = showAlerts ? initialOverviewData.openAlerts : 0;

  return (
    <header className="nf-shell-topbar">
      {/* Breadcrumb */}
      <div className="nf-shell-topbar-left">
        <button
          type="button"
          className="nf-shell-top-icon nf-shell-menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>

        <div className="nf-shell-breadcrumb">
          <span>NexusFlow</span>

          <ChevronRight size={14} />

          <strong>{currentPage}</strong>
        </div>
      </div>

      {/* Right controls */}
      <div className="nf-shell-topbar-right">
        {/* Global search */}
        {canAccess(role, "overview") && (
        <form
          className="nf-shell-search"
          role="search"
          onSubmit={e => {
            e.preventDefault();
            navigate("/");
          }}
        >
          <Search size={17} />

          <input
            type="search"
            value={search}
            onChange={e =>
              onSearchChange(e.target.value)
            }
            placeholder="Search city, WH code or region…"
            aria-label="Search city or warehouse"
          />

          <span className="nf-shell-search-shortcut">
            SEARCH
          </span>
        </form>
        )}

        {/* Notifications */}
        <div className="nf-shell-notification-wrap">
          <button
            type="button"
            className="nf-shell-top-icon"
            onClick={() =>
              setNotificationsOpen(v => !v)
            }
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            title="Notifications"
          >
            <Bell size={19} />
            {pending + alerts > 0 && (
              <span className="nf-shell-bell-count">{pending + alerts > 99 ? "99+" : pending + alerts}</span>
            )}
          </button>

          {notificationsOpen && (
            <div className="nf-shell-notification-panel">
              <div className="nf-shell-notification-header">
                <strong>Action Center</strong>
                <span>{roleInfo?.short}</span>
              </div>

              {showTransfers && (
              <Link to="/recommendations">
                <span className="nf-shell-notification-icon cyan">
                  <ArrowLeftRight size={18} />
                </span>

                <span>
                  <strong>Transfer Recommendations</strong>
                  <small>
                    {pending} proposals pending review
                  </small>
                </span>
              </Link>
              )}

              {showAlerts && (
              <Link to="/anomaly-alerts">
                <span className="nf-shell-notification-icon pink">
                  <ShieldAlert size={18} />
                </span>

                <span>
                  <strong>Potential Hoarding Alerts</strong>
                  <small>
                    {alerts} high / medium risk alerts
                  </small>
                </span>
              </Link>
              )}

              {!showTransfers && !showAlerts && (
                <div className="nf-shell-notification-empty">
                  You're all caught up. New items for your role will appear here.
                </div>
              )}

              <div className="nf-shell-notification-foot">
                Every decision requires human review
              </div>
            </div>
          )}
        </div>

        {/* Dark / light theme */}
        <button
          type="button"
          className="nf-shell-top-icon"
          onClick={toggleTheme}
          aria-label={
            theme === "dark"
              ? "Switch to light theme"
              : "Switch to dark theme"
          }
          title="Toggle theme"
        >
          {theme === "dark" ? (
            <Sun size={19} />
          ) : (
            <Moon size={19} />
          )}
        </button>

        {/* Signed-in user */}
        <div className="nf-shell-user-wrap">
          <button
            type="button"
            className={`nf-shell-profile ${menuOpen ? "is-open" : ""}`}
            onClick={() => setMenuOpen(v => !v)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
          >
            <div className={`nf-shell-avatar tone-${roleInfo?.tone || "blue"}`}>{initials}</div>

            <div className="nf-shell-profile-info">
              <strong>{user?.name}</strong>
              <small>{roleInfo?.short}</small>
            </div>

            <ChevronDown size={15} className="nf-shell-profile-chevron" />
          </button>

          {menuOpen && (
            <div className="nf-shell-user-menu" role="menu">
              <div className="nf-shell-user-head">
                <div className={`nf-shell-avatar lg tone-${roleInfo?.tone || "blue"}`}>{initials}</div>
                <div>
                  <strong>{user?.name}</strong>
                  <small>{user?.email}</small>
                </div>
              </div>

              <div className="nf-shell-user-role">
                <span className="nf-shell-user-role-icon"><KeyRound size={15} /></span>
                <div>
                  <strong>{role}</strong>
                  <small>
                    Access: {roleInfo?.screens.map(k => SCREENS[k].label).join(", ")}
                  </small>
                </div>
              </div>

              {role === "Warehouse Administrator" && (
                <div className="nf-shell-user-meta">Warehouse scope · {scopeLabel(user)}</div>
              )}

              <button type="button" role="menuitem" className="nf-shell-user-logout" onClick={signOut}>
                <LogOut size={15} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
