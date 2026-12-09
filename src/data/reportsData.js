import NETWORK from "./network.generated";
import { REGIONS } from "./overviewData";

const R = NETWORK.reports;
const fmt = n => Number(n).toLocaleString("en-US");

export const reportPeriods = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
];

// Network coverage = total reported stock / total 28-day demand rate.
const totalStock = NETWORK.warehouses.reduce(
  (s, w) => s + Object.values(w.med).reduce((a, [u]) => a + u, 0), 0);
const totalRate = NETWORK.warehouses.reduce(
  (s, w) => s + Object.values(w.detail).reduce((a, d) => a + (d.dailyRate || 0), 0), 0);
export const NETWORK_COVERAGE = (totalStock / totalRate).toFixed(1);

export const periodMetrics = Object.fromEntries(
  Object.entries(R.periods).map(([k, p]) => [k, {
    coverage: NETWORK_COVERAGE,
    accuracy: `${p.fillRate}%`,
    completed: fmt(p.completed),
    reviewed: fmt(p.blocked),
    units: fmt(p.units),
    requests: fmt(p.requests),
  }])
);

export const reportKpis = [
  { key: "coverage", label: "Network coverage", value: NETWORK_COVERAGE, suffix: "days", change: "Reported stock ÷ 28-day demand rate", tone: "green", icon: "◷" },
  { key: "accuracy", label: "Request fill rate", value: "", suffix: "", change: "Allocated ÷ requested units", tone: "blue", icon: "⌁" },
  { key: "completed", label: "Transfers executed", value: "", suffix: "", change: "Across all 62 warehouses", tone: "violet", icon: "⇄" },
  { key: "reviewed", label: "Transfers blocked", value: "", suffix: "", change: "Failed donor / receiver safety checks", tone: "amber", icon: "⛌" },
];

// Six months: fill rate and transfer pass rate (executed vs blocked).
export const performanceData = R.monthly.map(m => ({
  week: m.month,
  service: m.fillRate,
  accuracy: Math.round(1000 * m.transfers / Math.max(1, m.transfers + m.blocked)) / 10,
  transfers: m.transfers,
  units: m.units,
}));

const last = R.monthly.at(-1);
export const activityBreakdown = [
  { label: "Transfers executed", value: last.transfers, color: "#4F7CFF" },
  { label: "Procurement requests", value: last.requests, color: "#8B5CF6" },
  { label: "Transfers blocked", value: last.blocked, color: "#F59E0B" },
  { label: "Hoarding alerts", value: NETWORK.alerts.length, color: "#FF5C7A" },
];

const maxCov = Math.max(...R.regions.map(r => r.coverage));
export const warehousePerformance = R.regions
  .filter(r => REGIONS.includes(r.city))
  .map(r => ({ ...r, percent: Math.round((100 * r.coverage) / maxCov) }));

const alertRecords = NETWORK.alerts.map(a => {
  const w = NETWORK.warehouses.find(x => x.id === a.warehouseId);
  return {
    id: a.id, type: "Anomaly review", route: `${w.city} · ${a.warehouseId}`,
    city: w.city, province: w.province, medicine: a.medicine,
    detail: `${a.severity === "high" ? "High" : "Medium"} risk · ratio ${a.evidence.orderRatio}×`,
    date: new Date(`${a.alertDate}T00:00:00Z`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }),
    status: "Pending",
  };
});

export const historyRecords = [...R.history, ...alertRecords]
  .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

export const recentActivity = R.history.slice(0, 7).map(h => ({
  icon: h.type === "Transfer" ? "⇄" : "▤",
  title: `${h.type} ${h.id} · ${h.status.toLowerCase()}`,
  detail: `${h.route} · ${h.medicine} · ${h.detail}`,
  time: h.date.slice(0, 6),
}));

export const HISTORY_REGIONS = REGIONS;
