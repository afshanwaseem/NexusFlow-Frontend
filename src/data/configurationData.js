import NETWORK from "./network.generated";

export const initialConfiguration = {
  general: {
    systemName: "NexusFlow",
    organization: "NexusFlow manufacturer network (62 warehouses)",
    timezone: "Asia/Karachi",
    dateFormat: "DD/MM/YYYY",
    refreshInterval: "5",
    reportingPeriod: "Last 30 days",
    emailNotifications: true,
    auditLogging: true,
    maintenanceMode: false,
  },

  warehouses: NETWORK.warehouses.map(w => ({
    id: w.id,
    name: w.label,
    city: w.city,
    province: w.province,
    area: w.area,
    reviewArea: w.reviewArea,
    code: w.id,
    lat: w.lat,
    lon: w.lon,
    capacity: Object.values(w.detail).reduce((s, d) => s + d.capacity, 0),
    transferEligible: true,
    status: "Active",
  })),

  // Safety-stock days per warehouse and medicine (warehouse_assets: 3 days).
  thresholds: Object.fromEntries(
    NETWORK.warehouses.map(w => [
      w.id,
      Object.fromEntries(
        NETWORK.medicines.map(m => [m, w.detail[m].safetyDays ?? 3])
      ),
    ])
  ),

  // Medicine catalogue (SRS 1.1: limited to these three).
  medicines: NETWORK.medicines.map(m => ({
    id: m,
    name: m,
    code: m.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 6),
    status: "Active",
  })),

  alerts: {
    lowStockThreshold: 3,
    criticalStockThreshold: 1,
    anomalySensitivity: "Medium",
    lowStockAlerts: true,
    criticalStockAlerts: true,
    hoardingAlerts: true,
    transferAlerts: true,
  },

  models: [
    {
      id: 1,
      name: "Demand Forecasting",
      type: "Forecasting (Tayyab)",
      description: "13-week P10/P50/P90 demand per warehouse and medicine. Current baseline: empirical 26-week quantiles.",
      version: "baseline-26w-v1",
      status: "Active",
      accuracy: "Evaluation pending",
    },
    {
      id: 2,
      name: "MAPPO Transfer Optimizer",
      type: "Multi-agent RL (Roshaan)",
      description: "Warehouse-to-warehouse transfer proposals. Currently served by the reference planner.",
      version: "heuristic-ref",
      status: "In training",
      accuracy: "Not evaluated",
    },
    {
      id: 3,
      name: "XGBoost Hoarding Detector",
      type: "Gradient boosting",
      description: "Weekly hoarding risk per warehouse-medicine series, shown as High / Medium risk levels. A GNN was compared and not selected.",
      version: "xgb-v1.0",
      status: "Active",
      accuracy: "See FYP evaluation",
    },
  ],

  users: [
    {
      id: 1,
      name: "System Administrator",
      email: "admin@nexusflow.demo",
      role: "Administrator",
      status: "Active",
    },
    {
      id: 2,
      name: "Warehouse Manager",
      email: "manager@nexusflow.demo",
      role: "Warehouse Manager",
      status: "Active",
    },
    {
      id: 3,
      name: "Data Analyst",
      email: "analyst@nexusflow.demo",
      role: "Analyst",
      status: "Active",
    },
  ],

  integrations: [
    {
      id: 1,
      name: "Database Service",
      description: "Central inventory and warehouse database connection.",
      type: "Database",
      status: "Pending setup",
    },
    {
      id: 2,
      name: "REST API",
      description: "External system communication and data exchange.",
      type: "API",
      status: "Pending setup",
    },
    {
      id: 3,
      name: "Notification Service",
      description: "Email and operational alert delivery.",
      type: "Notifications",
      status: "Pending setup",
    },
    {
      id: 4,
      name: "AI Model Service",
      description: "Connection to forecasting and anomaly detection models.",
      type: "AI Service",
      status: "Pending setup",
    },
  ],
};

export const configurationSections = [
  {
    id: "overview",
    label: "Overview",
    description: "Configuration summary",
  },
  {
    id: "general",
    label: "General Settings",
    description: "System preferences",
  },
  {
    id: "warehouses",
    label: "Warehouse Management",
    description: "Warehouse information",
  },
  {
    id: "thresholds",
    label: "Safety-Stock Thresholds",
    description: "Per warehouse and medicine",
  },
  {
    id: "medicines",
    label: "Medicine Catalogue",
    description: "Medicines in scope",
  },
  {
    id: "alerts",
    label: "Alert Configuration",
    description: "Risk levels and notifications",
  },
  {
    id: "models",
    label: "AI Model Settings",
    description: "Model configuration",
  },
  {
    id: "users",
    label: "User & Access Control",
    description: "Roles and permissions",
  },
  {
    id: "integrations",
    label: "Integrations",
    description: "Connected services",
  },
];