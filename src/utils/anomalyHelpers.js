import { initialOverviewData, REGIONS } from '../data/overviewData';
import { ANOMALY_SNAPSHOT, REVIEW_ACTIONS } from '../data/anomalyData';

export const anomalyWarehouses = initialOverviewData.warehouses || [];
export const CITIES = REGIONS;
export const anomalyRegion = alert => findAnomalyWarehouse(alert.warehouseId)?.province || 'Unknown';
export const findAnomalyWarehouse = id => anomalyWarehouses.find(w => w.id === id) || null;
export const anomalyCity = alert => findAnomalyWarehouse(alert.warehouseId)?.city || 'Unknown';
export const anomalyWarehouseName = alert => findAnomalyWarehouse(alert.warehouseId)?.label || alert.warehouseId;
export const formatAlertUnits = n => Math.round(Number(n) || 0).toLocaleString('en-US');
export const formatSuspicion = n => Number(n || 0).toFixed(2);
export const statusLabel = status => ({
  open: 'Open', investigating: 'Investigating', legitimate: 'Marked Legitimate', dismissed: 'Dismissed'
}[status] || 'Unknown');

export function countFlags90Days(alert, asOf = ANOMALY_SNAPSHOT) {
  const end = Date.parse(`${asOf}T23:59:59Z`);
  const start = end - 90 * 86400000;
  return (alert.flagDates || []).filter(date => {
    const t = Date.parse(`${date}T12:00:00Z`);
    return Number.isFinite(t) && t >= start && t <= end;
  }).length;
}

export function getRepeatedAlerts(alerts) {
  return alerts
    .filter(a => countFlags90Days(a) >= 2)
    .sort((a, b) => countFlags90Days(b) - countFlags90Days(a) || b.suspicionScore - a.suspicionScore);
}

export function filterAnomalies(alerts, { search = '', severity = 'all', status = 'all', city = 'all', medicine = 'all' } = {}) {
  const q = String(search).trim().toLowerCase();
  return alerts.filter(alert => {
    const terms = [alert.id, alert.warehouseId, anomalyWarehouseName(alert), anomalyCity(alert), anomalyRegion(alert), alert.medicine, alert.description, alert.subtype].join(' ').toLowerCase();
    return (severity === 'all' || alert.severity === severity)
      && (status === 'all' || alert.status === status)
      && (city === 'all' || anomalyRegion(alert) === city || anomalyCity(alert) === city)
      && (medicine === 'all' || alert.medicine === medicine)
      && (!q || terms.includes(q));
  }).sort((a, b) => b.suspicionScore - a.suspicionScore);
}

export function getAlertKPIs(alerts) {
  return {
    active: alerts.filter(a => a.status === 'open' || a.status === 'investigating').length,
    high: alerts.filter(a => a.severity === 'high' && ['open', 'investigating'].includes(a.status)).length,
    investigating: alerts.filter(a => a.status === 'investigating').length,
    reviewed: alerts.filter(a => ['legitimate', 'dismissed'].includes(a.status)).length,
  };
}

export function makeReviewRecord(alert, action, comment, actor = 'Assigned reviewer') {
  const status = REVIEW_ACTIONS[action];
  if (!status) throw new Error('Unknown review action.');
  if (!alert || !['open', 'investigating'].includes(alert.status)) throw new Error('This case is already closed.');
  if (status === 'investigating' && alert.status === 'investigating') throw new Error('This case is already being investigated.');
  if (String(comment).trim().length < 8) throw new Error('Please enter a review note of at least 8 characters.');
  const timestamp = new Date().toISOString();
  return {
    id: `REV-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    alertId: alert.id, warehouseId: alert.warehouseId, medicine: alert.medicine,
    previousStatus: alert.status, status, action, reviewedBy: actor,
    reviewedAt: timestamp, reviewerComment: String(comment).trim(),
    // These are browser-local demonstration entries, NOT immutable operational audit logs.
    browserRecord: true,
  };
}

export function exportDemoReviewLog(history) {
  const documentData = {
    exportedAt: new Date().toISOString(),
    note: 'Review log exported from NexusFlow. Store the official audit record on the server.',
    entries: history,
  };
  const blob = new Blob([JSON.stringify(documentData, null, 2)], { type: 'application/json' });
  const uri = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = uri;
  link.download = 'NexusFlow_Alert_Review_Log.json';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(uri), 1000);
}