
import {
  FORECAST_START,
  FORECAST_WEEKS,
} from "../data/warehouseDetailData";

export const formatUnits = value =>
  Math.round(Number(value) || 0).toLocaleString("en-US");

export const clamp = (value, min, max) =>
  Math.min(max, Math.max(min, value));

export const getMedicineStock = (warehouse, medicine) => {
  const [units = 0, days = 0] =
    warehouse?.med?.[medicine] || [];

  return {
    units: Number(units) || 0,
    days: Number(days) || 0,
  };
};

export function getScopeStock(
  warehouse,
  medicine,
  allWarehouses,
  network = false
) {
  if (!network) {
    return getMedicineStock(warehouse, medicine);
  }

  const entries = allWarehouses.map(w =>
    getMedicineStock(w, medicine)
  );

  const units = entries.reduce(
    (sum, item) => sum + item.units,
    0
  );

  const totalDailyRate = allWarehouses.reduce(
    (sum, w) =>
      sum + (w?.detail?.[medicine]?.dailyRate || 0),
    0
  );

  return {
    units,
    days: totalDailyRate ? units / totalDailyRate : 0,
  };
}

export function coverageStatus(days, safetyDays = 7) {
  if (days <= 1) return "critical";
  if (days < safetyDays) return "risk";
  return "healthy";
}

// 13-week forecast from the dataset's derived/demand_forecast.csv
// (empirical 26-week P10/P50/P90 baseline, latest origin before the snapshot).
// Network view sums warehouse quantiles: a planning total, not a network quantile.
export function generateForecast({
  warehouse,
  medicine,
  warehouses,
  network = false,
}) {
  const scope = network ? warehouses : [warehouse];

  const anchor = new Date(
    `${FORECAST_START}T00:00:00Z`
  );

  return Array.from(
    { length: FORECAST_WEEKS },
    (_, i) => {
      const date = new Date(
        anchor.getTime() + i * 7 * 86400000
      );

      const sum = k =>
        scope.reduce(
          (acc, w) =>
            acc + (w?.detail?.[medicine]?.forecast?.[i]?.[k] || 0),
          0
        );

      return {
        week: i + 1,
        date: date.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          timeZone: "UTC",
        }),
        p10: sum(0),
        p50: sum(1),
        p90: sum(2),
      };
    }
  );
}

// Find first week when cumulative median
// demand exceeds current stock.
export function getStockGap(forecast, currentUnits) {
  let cumulative = 0;

  const weeks = forecast.map(row => {
    cumulative += row.p50;

    return {
      ...row,
      cumulative,
      shortfall: Math.max(
        0,
        cumulative - currentUnits
      ),
    };
  });

  return {
    weeks,
    gapWeek:
      weeks.findIndex(
        row => row.cumulative > currentUnits
      ) + 1 || null,
  };
}

// Last 26 weeks of reported customer demand (observed_daily_demand, weekly sums).
export function generateHistory({
  warehouse,
  medicine,
  warehouses,
  network = false,
}) {
  const scope = network ? warehouses : [warehouse];

  return Array.from({ length: 26 }, (_, i) =>
    scope.reduce(
      (acc, w) =>
        acc + (w?.detail?.[medicine]?.weeklyDemand?.[i] || 0),
      0
    )
  );
}

// Export the currently selected forecast as CSV.
export function exportForecastCSV(
  rows,
  warehouseId,
  medicine,
  network
) {
  const header = [
    "Week",
    "Date",
    "Warehouse",
    "Medicine",
    "P10",
    "P50",
    "P90",
    "Note",
  ];

  const data = rows.map(row => [
    row.week,
    row.date,
    network ? "NATIONAL NETWORK" : warehouseId,
    medicine,
    network ? "" : Math.round(row.p10),
    Math.round(row.p50),
    network ? "" : Math.round(row.p90),
    network
      ? "Network P50 total; network P10/P90 not available (FR-18)"
      : "NexusFlow baseline forecast: empirical 26-week quantiles",
  ]);

  const csv = [header, ...data]
    .map(line =>
      line
        .map(v =>
          `"${String(v).replace(/"/g, '""')}"`
        )
        .join(",")
    )
    .join("\r\n");

  const url = URL.createObjectURL(
    new Blob([csv], {
      type: "text/csv;charset=utf-8",
    })
  );

  const link = document.createElement("a");

  link.href = url;
  link.download =
    `NexusFlow-Forecast-${
      network ? "Network" : warehouseId
    }-${medicine.replace(/\W+/g, "-")}.csv`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
