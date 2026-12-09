
/*
  ================================================
  NEXUSFLOW — SCREEN 3
  TRANSFER RECOMMENDATIONS HELPERS
  ================================================

  Utility functions for:

  - Warehouse lookup
  - Medicine inventory
  - Transfer safety checks
  - Approval eligibility
  - Recommendation filtering
  - KPI calculations
  - Manual proposal creation
  - Decision log entries

  IMPORTANT:
  Safety checks mirror the transfer rules; the API must re-check them.
  They are not verified backend validations.
*/

// ==========================================
// IMPORT EXISTING WAREHOUSE DATA
// ==========================================

import {
  initialOverviewData,
} from "../data/overviewData";

// ==========================================
// WAREHOUSE DATA
// ==========================================

export const warehouses =
  initialOverviewData.warehouses || [];

// ==========================================
// FORMAT QUANTITY
// ==========================================

export function formatQuantity(value) {
  return Math.round(
    Number(value) || 0
  ).toLocaleString("en-US");
}

// ==========================================
// FIND WAREHOUSE BY ID
// ==========================================

export function getWarehouse(id) {
  return (
    warehouses.find(
      warehouse => warehouse.id === id
    ) || null
  );
}

// ==========================================
// GET WAREHOUSE NAME
// ==========================================

export function getWarehouseName(id) {
  const warehouse = getWarehouse(id);

  return (
    warehouse?.label ||
    id ||
    "Unknown Warehouse"
  );
}

// ==========================================
// GET WAREHOUSE CITY
// ==========================================

export function getWarehouseCity(id) {
  const warehouse = getWarehouse(id);

  return warehouse?.city || "Unknown";
}

// ==========================================
// GET MEDICINE INVENTORY
// ==========================================

export function getMedicineInventory(
  warehouseId,
  medicine
) {
  const warehouse = getWarehouse(
    warehouseId
  );

  const entry =
    warehouse?.med?.[medicine];

  if (Array.isArray(entry)) {
    return {
      units: Number(entry[0]) || 0,
      days: Number(entry[1]) || 0,
    };
  }

  return {
    units: 0,
    days: 0,
  };
}

// ==========================================
// SAFETY CHECKS
// ==========================================

export function getSafetyChecks(item) {
  const checks = item?.checks || {};

  return [
    {
      key: "stockProtection",

      title: "Source Stock Protection",

      passed:
        checks.stockProtection === true,

      description:
        "Donor keeps at least 5 + 3 days of " +
        "observed demand after the transfer, " +
        "and the receiver has need and headroom.",
    },

    {
      key: "arrivalTiming",

      title: "Arrival Lead Time",

      passed:
        checks.arrivalTiming === true,

      description:
        "Lead time is 3 days or less " +
        "(same city 1 day; others " +
        "ceil(km / 500) + 1, max 5).",
    },

    {
      key: "forecastValidity",

      title: "Fresh Stock Reports",

      passed:
        checks.forecastValidity === true,

      description:
        "The stock reports behind the " +
        "proposal are at most 2 days old.",
    },
  ];
}

// ==========================================
// CHECK TRANSFER APPROVAL ELIGIBILITY
// ==========================================

export function isTransferEligible(item) {
  if (!item) {
    return false;
  }

  // Only pending transfers can be approved.
  if (item.status !== "pending") {
    return false;
  }

  // Manually created transfers need
  // backend safety validation first.
  if (item.origin === "manual") {
    return false;
  }

  // Quantity must be positive.
  if (
    !Number.isFinite(Number(item.quantity)) ||
    Number(item.quantity) <= 0
  ) {
    return false;
  }

  // Source and destination must differ.
  if (
    !item.sourceWarehouseId ||
    !item.destinationWarehouseId ||
    item.sourceWarehouseId ===
      item.destinationWarehouseId
  ) {
    return false;
  }

  // All illustrative safety flags must pass.
  return getSafetyChecks(item).every(
    check => check.passed
  );
}

// ==========================================
// FILTER RECOMMENDATIONS
// ==========================================

export function filterRecommendations(
  items = [],
  search = "",
  priority = "all",
  status = "all"
) {
  const query = search
    .trim()
    .toLowerCase();

  return items.filter(item => {
    // Priority filter
    const priorityMatch =
      priority === "all" ||
      item.priority === priority;

    // Status filter
    const statusMatch =
      status === "all" ||
      item.status === status;

    // Searchable fields
    const searchableText = [
      item.id,
      item.medicine,
      item.sourceWarehouseId,
      item.destinationWarehouseId,

      getWarehouseCity(
        item.sourceWarehouseId
      ),

      getWarehouseCity(
        item.destinationWarehouseId
      ),

      getWarehouseName(
        item.sourceWarehouseId
      ),

      getWarehouseName(
        item.destinationWarehouseId
      ),

      item.reason,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const searchMatch =
      !query ||
      searchableText.includes(query);

    return (
      priorityMatch &&
      statusMatch &&
      searchMatch
    );
  });
}

// ==========================================
// CALCULATE TRANSFER KPIs
// ==========================================

export function getTransferKPIs(
  items = []
) {
  const pending = items.filter(
    item => item.status === "pending"
  ).length;

  const high = items.filter(
    item =>
      item.status === "pending" &&
      item.priority === "high"
  ).length;

  const approved = items.filter(
    item => item.status === "approved"
  ).length;

  const rejected = items.filter(
    item => item.status === "rejected"
  ).length;

  return {
    pending,
    high,
    approved,
    rejected,
  };
}

// ==========================================
// CREATE MANUAL TRANSFER PROPOSAL
// ==========================================

export function makeManualProposal(
  values
) {
  const quantity = Number(
    values.quantity
  );

  // Validate warehouses
  if (
    !values.sourceWarehouseId ||
    !values.destinationWarehouseId
  ) {
    throw new Error(
      "Please select both source and destination warehouses."
    );
  }

  // Both warehouses must exist.
  if (
    !getWarehouse(values.sourceWarehouseId) ||
    !getWarehouse(values.destinationWarehouseId)
  ) {
    throw new Error(
      "One or both selected warehouses are invalid."
    );
  }

  // Prevent sending to the same warehouse.
  if (
    values.sourceWarehouseId ===
    values.destinationWarehouseId
  ) {
    throw new Error(
      "Source and destination warehouses must be different."
    );
  }

  // Validate medicine.
  if (!values.medicine) {
    throw new Error(
      "Please select a medicine."
    );
  }

  // Validate quantity.
  if (
    !Number.isInteger(quantity) ||
    quantity <= 0
  ) {
    throw new Error(
      "Quantity must be a positive whole number."
    );
  }

  return {
    id: `MAN-${Date.now()}`,

    sourceWarehouseId:
      values.sourceWarehouseId,

    destinationWarehouseId:
      values.destinationWarehouseId,

    medicine:
      values.medicine,

    quantity,

    priority:
      values.priority || "medium",

    estimatedArrival:
      values.estimatedArrival ||
      "Not scheduled",

    reviewDue:
      "Manual review required",

    status:
      "pending",

    origin:
      "manual",

    reason:
      values.reason?.trim() ||
      "Manual stock transfer proposal awaiting validation.",

    forecastRun:
      "Not validated",

    stockSnapshot:
      "Not validated",

    // Safety checks remain unverified.
    checks: {
      stockProtection: false,
      arrivalTiming: false,
      forecastValidity: false,
    },
  };
}

// ==========================================
// CREATE DECISION LOG ENTRY
// ==========================================

export function makeDecisionEntry(
  item,
  decision,
  reason = "",
  actor = "Warehouse Administrator"
) {
  if (!item) {
    throw new Error(
      "Cannot record a decision without a proposal."
    );
  }

  if (
    decision !== "approved" &&
    decision !== "rejected"
  ) {
    throw new Error(
      "Decision must be approved or rejected."
    );
  }

  return {
    id: `LOG-${Date.now()}`,

    transferId:
      item.id,

    decision,

    reason,

    medicine:
      item.medicine,

    quantity:
      item.quantity,

    sourceWarehouseId:
      item.sourceWarehouseId,

    destinationWarehouseId:
      item.destinationWarehouseId,

    timestamp:
      new Date().toISOString(),

    actor,
  };
}
