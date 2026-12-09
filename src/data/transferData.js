/*
  NEXUSFLOW — SCREEN 3 · TRANSFER RECOMMENDATIONS

  Built from operational/warehouse_transfers.csv in the seed42 v2 dataset:
  the last three days of proposals from the dataset's stock-based reference
  heuristic (not a trained MAPPO policy). Blocked proposals keep their failed
  safety check so reviewers can see why a transfer must not go ahead.
*/
import NETWORK from "./network.generated";

export const TRANSFER_STORAGE_KEY = "nexusflow-s3-v2";

export const TRANSFER_PRIORITIES = [
  { value: "high", label: "High Priority" },
  { value: "medium", label: "Medium Priority" },
  { value: "low", label: "Low Priority" },
];

export const TRANSFER_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
};

export const TRANSFER_FORECAST_REFERENCE = {
  snapshot: new Date(`${NETWORK.snapshot}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric", timeZone: "UTC",
  }),
  run: `fc-${NETWORK.forecastReference.replaceAll("-", "")}`,
  model: "Reference heuristic (MAPPO pending)",
};

const allPass = t => Object.values(t.checks).every(Boolean);

// Proposals that pass every check first, then the ones a reviewer must reject.
export const initialTransferRecommendations = [...NETWORK.transfers].sort(
  (a, b) => Number(allPass(b)) - Number(allPass(a))
);

export const initialDecisionLog = [];

export function createInitialTransferState() {
  return {
    items: initialTransferRecommendations.map(recommendation => ({
      ...recommendation,
      checks: { ...recommendation.checks },
    })),
    log: [...initialDecisionLog],
  };
}
