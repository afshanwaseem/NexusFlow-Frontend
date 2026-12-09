import NETWORK from "./network.generated";

// First forecast week = the Monday after the dataset's last forecast origin.
const nextDay = iso => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};

export const FORECAST_REFERENCE = NETWORK.forecastReference;
export const FORECAST_START = nextDay(NETWORK.forecastReference);
export const FORECAST_WEEKS = 13;

// Weekly history buckets (week-ending Sundays) for the last 26 weeks.
export const HISTORY_WEEKS = NETWORK.weeks;

// Dataset assets: safety_stock_days = 3, target_coverage_days = 22.
export const DEFAULT_SAFETY_DAYS = {
  "Cili-penem": 3,
  Dexal: 3,
  "Bio-cort": 3,
};

export const TARGET_COVERAGE_DAYS = 22;

// Shipments in transit at the snapshot + transfers dispatched in the last 7 days.
export const shipmentPlans = Object.fromEntries(
  Object.entries(NETWORK.shipments).map(([warehouseId, rows]) => [
    warehouseId,
    rows.map(row => ({ ...row, warehouseId })),
  ])
);
