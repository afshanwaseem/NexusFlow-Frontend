/*
  NEXUSFLOW — ROLE-BASED ACCESS CONTROL  (SRS v4.0: FR-24, Table 4, Figure 2, Table 62)

  Single source of truth for who can open which screen and perform which action.

    • Warehouse Administrator        – UC-4 overview, UC-9 forecast, UC-1/UC-2 transfers, UC-7 reports
    • Assigned Manufacturer Reviewer – UC-3 potential hoarding review (Screen 4)
    • Manufacturer Manager           – UC-10 production-draft review on "Reports / drafts" (Figure 13)
    • System Administrator           – UC-5 configuration and accounts, UC-7 reports;
                                        admin permission does not grant operational approval

  Warehouse records follow each user's assigned scope (FR-24): a Warehouse
  Administrator can decide only on transfers that involve a warehouse in scope.

  The frontend hides and disables what a role may not use; the API must return
  401 / 403 for the same cases (FR-24, NFR-4).
*/

export const SCREENS = {
  overview: { path: "/", label: "National Overview" },
  detail: { path: "/stock-levels", label: "Warehouse Detail" },
  transfers: { path: "/recommendations", label: "Transfers" },
  alerts: { path: "/anomaly-alerts", label: "Potential Hoarding Alerts" },
  reports: { path: "/reports", label: "Reports & History" },
  configuration: { path: "/settings", label: "Configuration" },
};

export const ACTIONS = {
  TRANSFER_CREATE: "transfer.create",
  TRANSFER_DECIDE: "transfer.decide",
  FORECAST_EXPORT: "forecast.export",
  THRESHOLDS_EDIT: "thresholds.edit",
  ALERT_REVIEW: "alert.review",
  REPORT_EXPORT: "report.export",
  PRODUCTION_REVIEW: "production.review",
  CONFIG_EDIT: "config.edit",
  USERS_MANAGE: "users.manage",
};

export const ROLE_DEFINITIONS = [
  {
    id: "warehouse_admin",
    name: "Warehouse Administrator",
    short: "Warehouse Admin",
    tone: "blue",
    summary: "Monitors stock, forecasts and transfers for assigned warehouses.",
    screens: ["overview", "detail", "transfers", "reports"],
    actions: [
      ACTIONS.TRANSFER_CREATE,
      ACTIONS.TRANSFER_DECIDE,
      ACTIONS.FORECAST_EXPORT,
      ACTIONS.REPORT_EXPORT,
    ],
  },
  {
    id: "reviewer",
    name: "Assigned Manufacturer Reviewer",
    short: "Reviewer",
    tone: "pink",
    summary: "Investigates potential hoarding alerts and records review outcomes.",
    screens: ["alerts"],
    actions: [ACTIONS.ALERT_REVIEW],
  },
  {
    id: "manager",
    name: "Manufacturer Manager",
    short: "Manager",
    tone: "violet",
    summary: "Approves or rejects production-request drafts and follows reports.",
    screens: ["reports"],
    actions: [ACTIONS.PRODUCTION_REVIEW, ACTIONS.REPORT_EXPORT],
  },
  {
    id: "sysadmin",
    name: "System Administrator",
    short: "System Admin",
    tone: "cyan",
    summary: "Manages configuration, users, alert rules and integrations.",
    screens: ["configuration", "reports"],
    actions: [ACTIONS.CONFIG_EDIT, ACTIONS.THRESHOLDS_EDIT, ACTIONS.USERS_MANAGE, ACTIONS.REPORT_EXPORT],
  },
];

export const ROLE_NAMES = ROLE_DEFINITIONS.map(r => r.name);

export const getRole = name =>
  ROLE_DEFINITIONS.find(r => r.name === name || r.id === name) || null;

export const canAccess = (roleName, screen) =>
  Boolean(getRole(roleName)?.screens.includes(screen));

export const can = (roleName, action) =>
  Boolean(getRole(roleName)?.actions.includes(action));

export const homePath = roleName => {
  const first = getRole(roleName)?.screens[0];
  return first ? SCREENS[first].path : "/login";
};

export const screenForPath = pathname =>
  Object.entries(SCREENS).find(([, s]) => s.path === pathname)?.[0] ||
  (pathname === "/inventory-map" ? "overview" : null);

// Assigned warehouse scope (FR-24). "national" = every warehouse.
export const inScope = (user, warehouseIds = []) => {
  const scope = user?.scope ?? "national";
  if (scope === "national") return true;
  return warehouseIds.some(id => scope.includes(id));
};

export const scopeLabel = user => {
  const scope = user?.scope ?? "national";
  if (scope === "national") return "All 62 warehouses";
  return scope.join(", ");
};

// Legacy shape used by existing components: { roleName: [screenKey, ...] }
export const PERMISSIONS = Object.fromEntries(
  ROLE_DEFINITIONS.map(r => [r.name, r.screens])
);
