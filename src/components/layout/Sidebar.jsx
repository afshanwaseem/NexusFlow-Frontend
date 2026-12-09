
import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ACTIONS, can, canAccess as roleCanAccess, getRole, homePath } from "../../config/roles";

import {
  Boxes,
  LayoutDashboard,
  Warehouse,
  ArrowLeftRight,
  ShieldAlert,
  ClipboardList,
  SlidersHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  LockKeyhole,
  X,
} from "lucide-react";

const navItems = [
  {
    name: "National Overview",
    path: "/",
    key: "overview",
    icon: LayoutDashboard,
  },
  {
    name: "Warehouse Detail",
    path: "/stock-levels",
    key: "detail",
    icon: Warehouse,
  },
  {
    name: "Transfers",
    path: "/recommendations",
    key: "transfers",
    icon: ArrowLeftRight,
  },
  {
    name: "Potential Hoarding Alerts",
    path: "/anomaly-alerts",
    key: "alerts",
    icon: ShieldAlert,
  },
  {
    name: "Reports & History",
    path: "/reports",
    key: "reports",
    icon: ClipboardList,
  },
  {
    name: "Configuration",
    path: "/settings",
    key: "configuration",
    icon: SlidersHorizontal,
  },
];

export default function Sidebar({
  role = "Warehouse Administrator",
  mobileOpen = false,
  onClose = () => {},
  onNewTransfer = () => {},
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [notice, setNotice] = useState("");

  const location = useLocation();

  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const allowed = key => roleCanAccess(role, key);
  const visibleItems = navItems.filter(item => allowed(item.key));
  const roleInfo = getRole(role);

  const navigateItem = (event, item) => {
    if (!allowed(item.key)) {
      event.preventDefault();
      setNotice("Not available for your role");
      return;
    }

    onClose();
  };

  const overviewActive =
    location.pathname === "/" ||
    location.pathname === "/inventory-map";

  return (
    <>
      {mobileOpen && (
        <button
          className="nf-shell-backdrop"
          onClick={onClose}
          aria-label="Close navigation"
        />
      )}

      <aside
        className={`nf-shell-sidebar ${
          collapsed ? "is-collapsed" : ""
        } ${mobileOpen ? "is-mobile-open" : ""}`}
      >
        {/* Brand */}
        <div className="nf-shell-brand-row">
          <NavLink
            to={homePath(role)}
            className="nf-shell-brand"
            onClick={onClose}
          >
            <span className="nf-shell-logo">
              <Boxes size={23} strokeWidth={2.1} />
            </span>

            <span className="nf-shell-brand-copy">
              <strong>NexusFlow</strong>
              <small>SUPPLY INTELLIGENCE</small>
            </span>
          </NavLink>

          <button
            type="button"
            className="nf-shell-mobile-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        {/* Collapse */}
        <button
          className="nf-shell-collapse"
          type="button"
          onClick={() => setCollapsed(v => !v)}
          title={
            collapsed ? "Expand sidebar" : "Collapse sidebar"
          }
        >
          {collapsed ? (
            <PanelLeftOpen size={17} />
          ) : (
            <PanelLeftClose size={17} />
          )}
        </button>

        {/* Navigation */}
        <div className="nf-shell-menu-label">
          {roleInfo ? `${roleInfo.short.toUpperCase()} WORKSPACE` : "WORKSPACE"}
        </div>

        <nav
          className="nf-shell-nav"
          aria-label="Main navigation"
        >
          {visibleItems.map(item => {
            const Icon = item.icon;
            const canAccess = allowed(item.key);

            return (
              <NavLink
                key={item.key}
                to={item.path}
                end={item.key === "overview"}
                aria-disabled={!canAccess}
                title={
                  canAccess
                    ? item.name
                    : "Not available for your role"
                }
                onClick={e => navigateItem(e, item)}
                className={({ isActive }) => {
                  const active =
                    item.key === "overview"
                      ? overviewActive
                      : isActive;

                  return [
                    "nf-shell-nav-item",
                    active ? "is-active" : "",
                    !canAccess ? "is-locked" : "",
                  ].join(" ");
                }}
              >
                <Icon
                  size={19}
                  strokeWidth={1.8}
                  className="nf-shell-nav-icon"
                />

                <span className="nf-shell-nav-name">
                  {item.key === "reports" && can(role, ACTIONS.PRODUCTION_REVIEW)
                    ? "Reports & Drafts"
                    : item.name}
                </span>

                {!canAccess && (
                  <LockKeyhole
                    size={13}
                    className="nf-shell-nav-lock"
                  />
                )}

                {canAccess && item.key === "alerts" && (
                  <span className="nf-shell-nav-indicator" />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div className="nf-shell-sidebar-bottom">
          <div className="nf-shell-system-status">
            <span className="nf-shell-status-dot" />

            <div>
              <strong>NexusFlow Network</strong>
              <small>62 warehouses · 49 cities</small>
            </div>
          </div>

          {can(role, ACTIONS.TRANSFER_CREATE) && allowed("overview") && (
            <button
              type="button"
              className="nf-shell-new-transfer"
              title="Create a manual transfer draft"
              onClick={() => {
                onNewTransfer();
                onClose();
              }}
            >
              <Plus size={19} />
              <span>New Transfer</span>
            </button>
          )}

          <p className="nf-shell-version">
            NexusFlow · FYP 2026–27
          </p>
        </div>

        {notice && (
          <div className="nf-shell-sidebar-notice" role="status">
            {notice}
          </div>
        )}
      </aside>
    </>
  );
}
