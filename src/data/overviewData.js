/*
  NEXUSFLOW — NATIONAL OVERVIEW DATA

  NexusFlow network: 62 warehouses, 49 cities, 3 medicines.
  network.generated.js is produced by scripts/build_network.py.
*/

import NETWORK from "./network.generated";

export { NETWORK };

// ==========================================
// MEDICINES
// ==========================================

export const MEDICINES = NETWORK.medicines;

// ==========================================
// USER ROLES & PERMISSIONS (see src/config/roles.js)
// ==========================================

export { ROLE_NAMES as ROLES, PERMISSIONS } from "../config/roles";

// ==========================================
// REGIONS (provinces / territories)
// ==========================================

export const REGIONS = [
  "Punjab",
  "Khyber Pakhtunkhwa",
  "Islamabad Capital Territory",
  "Azad Kashmir",
  "Gilgit-Baltistan",
  "Sindh",
  "Balochistan",
].filter(region =>
  NETWORK.warehouses.some(w => w.province === region)
);

export const REGION_SHORT = {
  Punjab: "Punjab",
  "Khyber Pakhtunkhwa": "KP",
  "Islamabad Capital Territory": "ICT",
  "Azad Kashmir": "AJK",
  "Gilgit-Baltistan": "GB",
  Sindh: "Sindh",
  Balochistan: "Balochistan",
};

// ==========================================
// DATE HELPERS
// ==========================================

export const formatDate = iso =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export const SNAPSHOT_LABEL = formatDate(NETWORK.snapshot);

// ==========================================
// NATIONAL OVERVIEW DATA
// ==========================================

export const initialOverviewData = {
  snapshot: SNAPSHOT_LABEL,

  pendingTransfers: NETWORK.transfers.length,

  openAlerts: NETWORK.alerts.length,

  // 49 proxy cities (GeoNames town points) with map positions
  cities: NETWORK.cities,

  // 62 warehouses. med: { medicine: [reported stock units, days of cover] }
  warehouses: NETWORK.warehouses,

  // City pairs within the dataset's 200 km peer radius
  routes: NETWORK.links,

  // Largest inter-city transfer flows in the last 7 days
  flows: NETWORK.flows,

  counts: NETWORK.counts,
};

export const findWarehouse = id =>
  NETWORK.warehouses.find(w => w.id === id) || null;

export const warehouseName = id => {
  const w = findWarehouse(id);
  return w ? `${w.label}` : id;
};
