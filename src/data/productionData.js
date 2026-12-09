/*
  Production-request draft (SRS FR-26 / UC-10 / BR-10 / BR-11).

  For each warehouse and medicine: cumulative 13-week P50 demand is compared with
  reported stock plus stock already in transit. The remaining need, from the first
  week supply runs short, is drafted as a production quantity with a required-by
  date. Pending transfers stay conditional and are not counted as supply (BR-11).
*/
import NETWORK from "./network.generated";
import { FORECAST_START } from "./warehouseDetailData";

const MANUFACTURER_LEAD_DAYS = 4;
const ROUND_TO = 50;

const addDays = (iso, days) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

const rows = [];

NETWORK.warehouses.forEach(w => {
  NETWORK.medicines.forEach(m => {
    const d = w.detail[m];
    const supply = w.med[m][0] + (d.inTransit || 0);
    let cumulative = 0;
    let gapWeek = null;
    d.forecast.forEach(([, p50], i) => {
      cumulative += p50 || 0;
      if (gapWeek === null && cumulative > supply) gapWeek = i + 1;
    });
    if (gapWeek === null) return;
    const need = Math.ceil((cumulative - supply) / ROUND_TO) * ROUND_TO;
    if (need <= 0) return;
    const requiredBy = addDays(FORECAST_START, (gapWeek - 1) * 7);
    const leadDaysAvailable = (gapWeek - 1) * 7;
    rows.push({
      key: `${w.id}-${m}`,
      week: gapWeek,
      warehouseId: w.id,
      warehouse: w.label,
      city: w.city,
      province: w.province,
      medicine: m,
      supply,
      demand13: Math.round(cumulative),
      units: need,
      requiredBy,
      timingWarning: leadDaysAvailable < MANUFACTURER_LEAD_DAYS,
    });
  });
});

rows.sort((a, b) => a.week - b.week || b.units - a.units);

const byMedicine = NETWORK.medicines.map(m => {
  const list = rows.filter(r => r.medicine === m);
  return {
    medicine: m,
    lines: list.length,
    units: list.reduce((s, r) => s + r.units, 0),
    warnings: list.filter(r => r.timingWarning).length,
  };
});

export const PRODUCTION_STORAGE_KEY = "nexusflow-production-decisions-v1";

export const productionDraft = {
  id: `PD-${NETWORK.snapshot.replaceAll("-", "")}`,
  revision: 1,
  createdAt: NETWORK.snapshot,
  forecastRun: `fc-${NETWORK.forecastReference.replaceAll("-", "")}`,
  inventorySnapshot: NETWORK.snapshot,
  leadDays: MANUFACTURER_LEAD_DAYS,
  rows,
  byMedicine,
  totals: {
    lines: rows.length,
    units: rows.reduce((s, r) => s + r.units, 0),
    warehouses: new Set(rows.map(r => r.warehouseId)).size,
    warnings: rows.filter(r => r.timingWarning).length,
  },
};
