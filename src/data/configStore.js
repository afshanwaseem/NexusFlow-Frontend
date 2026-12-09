/*
  Saved system configuration (SRS FR-23 / UC-5).

  The System Administrator edits configuration; once saved and validated it is
  kept here and read by other screens (for example, safety-stock thresholds on
  Warehouse Detail). Replace load/save with API calls when the backend exists.
*/
import { initialConfiguration } from "./configurationData";

export const CONFIG_STORAGE_KEY = "nexusflow-configuration-v2";

const clone = value => JSON.parse(JSON.stringify(value));

export function loadConfiguration() {
  try {
    const saved = JSON.parse(localStorage.getItem(CONFIG_STORAGE_KEY) || "null");
    if (saved && typeof saved === "object") {
      return { ...clone(initialConfiguration), ...saved };
    }
  } catch {
    /* fall back to defaults */
  }
  return clone(initialConfiguration);
}

export function saveConfiguration(configuration) {
  localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(configuration));
}

export function resetConfiguration() {
  try {
    localStorage.removeItem(CONFIG_STORAGE_KEY);
  } catch {
    /* storage unavailable */
  }
  return clone(initialConfiguration);
}

// Safety-stock days for one warehouse and medicine (falls back to 3 days).
export function getSafetyDays(warehouseId, medicine) {
  const config = loadConfiguration();
  return Number(config.thresholds?.[warehouseId]?.[medicine]) || 3;
}

export function getMedicineNames() {
  const config = loadConfiguration();
  return Object.fromEntries((config.medicines || []).map(m => [m.id, m.name]));
}

/* FR-23: reject invalid values such as negative thresholds and empty names. */
export function validateConfiguration(c) {
  const errors = [];

  if (!c.general?.systemName?.trim()) errors.push("System name cannot be empty.");
  if (!c.general?.organization?.trim()) errors.push("Organisation cannot be empty.");

  const low = Number(c.alerts?.lowStockThreshold);
  const critical = Number(c.alerts?.criticalStockThreshold);
  if (!(low > 0)) errors.push("At-risk threshold must be greater than 0 days.");
  if (!(critical > 0)) errors.push("Critical threshold must be greater than 0 days.");
  if (critical >= low) errors.push("Critical threshold must be lower than the at-risk threshold.");

  let badThresholds = 0;
  Object.values(c.thresholds || {}).forEach(byMedicine => {
    Object.values(byMedicine).forEach(v => {
      const n = Number(v);
      if (v === "" || !Number.isFinite(n) || n < 0 || n > 60) badThresholds += 1;
    });
  });
  if (badThresholds) {
    errors.push(`${badThresholds} safety-stock value${badThresholds > 1 ? "s are" : " is"} empty, negative or above 60 days.`);
  }

  const names = (c.medicines || []).map(m => m.name.trim().toLowerCase());
  if (names.some(n => !n)) errors.push("Medicine names cannot be empty.");
  if (new Set(names).size !== names.length) errors.push("Medicine names must be unique.");

  (c.warehouses || []).forEach(w => {
    if (!w.name?.trim()) errors.push(`${w.id} needs a name.`);
    if (!w.city?.trim()) errors.push(`${w.id} needs a city.`);
  });

  return errors;
}
