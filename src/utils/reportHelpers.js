export const reportTabs = [
  { id: "overview", label: "Overview" },
  { id: "inventory", label: "Procurement" },
  { id: "transfers", label: "Transfers" },
  { id: "alerts", label: "Anomaly Reviews" },
  { id: "audit", label: "Audit Trail" },
];

export const tableCopy = {
  overview: ["Operational history", "Search and inspect recent system records"],
  inventory: ["Procurement history", "Warehouse requests and manufacturer allocations"],
  transfers: ["Transfer history", "Executed and blocked warehouse-to-warehouse transfers"],
  alerts: ["Hoarding alert history", "Risk alerts awaiting a reviewer decision"],
  audit: ["Audit trail", "Chronological record of system and user actions"],
};

export function filterReportRecords(records, { tab, search, status, city, medicine = "all", fromDate = "", toDate = "" }) {
  const query = search.trim().toLowerCase();

  return records.filter((record) => {
    const matchesTab =
      tab === "overview" ||
      tab === "audit" ||
      (tab === "inventory" && record.type === "Procurement request") ||
      (tab === "transfers" && record.type === "Transfer") ||
      (tab === "alerts" && record.type === "Anomaly review");

    const searchable = [
      record.id, record.type, record.route, record.city, record.province,
      record.medicine, record.detail, record.date, record.status,
    ].join(" ").toLowerCase();

    return (
      matchesTab &&
      searchable.includes(query) &&
      (status === "all" || record.status === status) &&
      (city === "all" || record.city === city) &&
      (medicine === "all" || record.medicine === medicine) &&
      (!fromDate || Date.parse(record.date) >= Date.parse(fromDate)) &&
      (!toDate || Date.parse(record.date) <= Date.parse(toDate) + 86399999)
    );
  });
}

export function statusClass(status) {
  return {
    Completed: "rh-status-green",
    Approved: "rh-status-blue",
    Reviewed: "rh-status-violet",
    Pending: "rh-status-amber",
    Rejected: "rh-status-red",
  }[status] || "rh-status-blue";
}

export function exportRecordsToCsv(records) {
  const header = ["Record ID", "Record type", "Warehouse / Route", "Region", "Medicine", "Quantity / Detail", "Date", "Status"];
  const rows = records.map((record) => [
    record.id, record.type, record.route, record.province,
    record.medicine, record.detail, record.date, record.status,
  ]);
  return [header, ...rows]
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
    .join("\n");
}
