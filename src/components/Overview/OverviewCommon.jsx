
import { useEffect, useState } from "react";
import { PERMISSIONS, ROLES } from "../../data/overviewData";
import Select from "../common/Select";

const paths = {
  overview: (
    <>
      <rect x="3" y="4" width="8" height="8" rx="1" />
      <rect x="13" y="4" width="8" height="5" rx="1" />
      <rect x="13" y="11" width="8" height="9" rx="1" />
      <rect x="3" y="14" width="8" height="6" rx="1" />
    </>
  ),
  detail: <path d="M3 9 12 4l9 5-9 5-9-5Zm0 0v9l9 4 9-4V9M12 14v8" />,
  transfers: <path d="M3 7h18m-5-4 5 4-5 4M21 17H3m5-4-5 4 5 4" />,
  alerts: <path d="M12 2 2 21h20L12 2Zm0 7v5m0 3v1" />,
  reports: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M8 17v-5m4 5V7m4 10v-7" />
    </>
  ),
  configuration: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2" />
    </>
  ),
  bell: <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-9 12h4" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19" />
    </>
  ),
  moon: <path d="M20 16A9 9 0 0 1 8 4a9 9 0 1 0 12 12Z" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m16 16 5 5" />
    </>
  ),
  download: <path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4" />,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="M5 5l14 14M19 5 5 19" />,
  reset: <path d="M3 11a9 9 0 1 1 3 7M3 5v6h6" />,
};

export function Icon({ name = "overview", size = 18 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.overview}
    </svg>
  );
}

export const fmt = n =>
  Number(n || 0).toLocaleString("en-US");

export const totalStock = w =>
  Object.values(w.med).reduce(
    (sum, [stock]) => sum + Number(stock),
    0
  );

export const minDays = w =>
  Math.min(
    ...Object.values(w.med).map(([, days]) => days)
  );

// Pooled days of cover: total reported stock / total 28-day demand rate.
export const poolDays = (list, medicine = "All") => {
  const meds = medicine === "All" ? Object.keys(list[0]?.med || {}) : [medicine];
  let stock = 0;
  let rate = 0;
  list.forEach(w => {
    meds.forEach(m => {
      stock += Number(w.med[m]?.[0]) || 0;
      rate += Number(w.detail?.[m]?.dailyRate) || 0;
    });
  });
  return rate > 0 ? stock / rate : 99;
};

export const status = days =>
  days <= 1 ? "Critical" :
  days <= 3 ? "At risk" : "Healthy";

export const statusClass = days =>
  days <= 1 ? "critical" :
  days <= 3 ? "risk" : "healthy";

const navigation = [
  ["overview", "National Overview"],
  ["detail", "Warehouse Detail"],
  ["transfers", "Transfers"],
  ["alerts", "Potential Hoarding Alerts"],
  ["reports", "Reports & History"],
  ["configuration", "Configuration"],
];

export function Sidebar({
  role,
  collapsed,
  onCollapse,
  onNavigate,
  onNewTransfer,
}) {
  return (
    <aside className={`nf-sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="nf-brand">
        <span className="nf-brand-mark">N</span>
        <div>
          <strong>NexusFlow</strong>
          <small>SUPPLY INTELLIGENCE</small>
        </div>
      </div>

      <button
        className="nf-collapse"
        onClick={onCollapse}
        title="Collapse sidebar"
      >
        {collapsed ? "›" : "‹"}
      </button>

      <div className="nf-menu-title">WORKSPACE</div>

      <nav className="nf-menu">
        {navigation.map(([key, label]) => {
          const allowed = PERMISSIONS[role].includes(key);

          return (
            <button
              key={key}
              className={`nf-menu-item ${
                key === "overview" ? "active" : ""
              } ${allowed ? "" : "locked"}`}
              title={
                allowed
                  ? label
                  : "Not available for your role"
              }
              onClick={() => onNavigate(key)}
            >
              <Icon name={key} />
              <span>{label}</span>
              <b>{allowed ? "" : "⌁"}</b>
            </button>
          );
        })}
      </nav>

      <div className="nf-sidebar-bottom">
        <div className="nf-online">
          <span />
          All systems in demo mode
        </div>

        <button className="nf-primary" onClick={onNewTransfer}>
          <Icon name="plus" size={16} />
          <span>New Transfer</span>
        </button>
      </div>
    </aside>
  );
}

export function Topbar({
  role,
  onRole,
  theme,
  onTheme,
  query,
  onSearch,
  onNotify,
}) {
  return (
    <header className="nf-topbar">
      <div className="nf-breadcrumb">
        Command Center <span>/</span>
        <strong>National Overview</strong>
      </div>

      <div className="nf-top-actions">
        <label className="nf-search">
          <Icon name="search" size={17} />
          <input
            placeholder="Search warehouse or city..."
            value={query}
            onChange={e => onSearch(e.target.value)}
          />
        </label>

        <button
          className="nf-icon-btn"
          title="Notifications"
          onClick={onNotify}
        >
          <Icon name="bell" />
          <i />
        </button>

        <button
          className="nf-icon-btn"
          title="Change theme"
          onClick={onTheme}
        >
          <Icon name={theme === "dark" ? "sun" : "moon"} />
        </button>

        <Select
          className="nf-role"
          value={role}
          onChange={e => onRole(e.target.value)}
          aria-label="Preview role"
        >
          {ROLES.map(r => <option key={r}>{r}</option>)}
        </Select>

        <div className="nf-avatar">NF</div>
      </div>
    </header>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  color,
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      setCount(value);
      return;
    }

    let id;
    let start;

    const animate = t => {
      if (!start) start = t;

      const p = Math.min(1, (t - start) / 900);

      setCount(
        Math.round(value * (1 - (1 - p) ** 3))
      );

      if (p < 1) {
        id = requestAnimationFrame(animate);
      }
    };

    id = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(id);
  }, [value]);

  return (
    <div
      className="nf-card nf-stat"
      style={{ "--stat-color": color }}
    >
      <div className="nf-stat-label">
        {label}
        <span className="nf-stat-icon">
          <Icon name={icon} />
        </span>
      </div>

      <strong>{fmt(count)}</strong>
      <small>{hint}</small>
    </div>
  );
}

export function ActionsPanel({
  pending,
  alerts,
  onTransfers,
  onAlerts,
  onEdit,
}) {
  return (
    <aside className="nf-actions nf-card">
      <div className="nf-section-title">
        <div>
          <h2>Today's Actions</h2>
          <p>Human review queue</p>
        </div>
        <span className="nf-live"><i /> DEMO</span>
      </div>

      <div className="nf-action">
        <div className="nf-action-line">
          <span className="nf-dot cyan" />
          Transfer recommendations
          <b>{pending} pending</b>
        </div>

        <p>
          AI transfer proposals require stock and arrival
          checks before an authorised person can approve.
        </p>

        <button
          className="nf-secondary"
          onClick={onTransfers}
        >
          Review Recommendations →
        </button>
      </div>

      <div className="nf-action">
        <div className="nf-action-line">
          <span className="nf-dot pink" />
          Potential hoarding alerts
          <b>{alerts} open</b>
        </div>

        <p>
          Unconfirmed warehouse procurement findings for
          review. A score is not proof.
        </p>

        <button className="nf-secondary" onClick={onAlerts}>
          View All Alerts →
        </button>
      </div>

      <div className="nf-action-bottom">
        <div>
          <small>DEMO NETWORK</small>
          <strong>5 cities · editable warehouses</strong>
        </div>

        <button className="nf-mini-btn" onClick={onEdit}>
          Edit sample data
        </button>
      </div>
    </aside>
  );
}
