
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  createInitialTransferState,
  TRANSFER_STORAGE_KEY,
} from "../../data/transferData";

import {
  filterRecommendations,
  isTransferEligible,
  makeDecisionEntry,
} from "../../utils/transferHelpers";

import TransferKPIs from "../../components/TransferRecommendations/TransferKPIs";
import RecommendationFilters from "../../components/TransferRecommendations/RecommendationFilters";
import RecommendationDeck from "../../components/TransferRecommendations/RecommendationDeck";
import SafetyValidation from "../../components/TransferRecommendations/SafetyValidation";
import DecisionControls from "../../components/TransferRecommendations/DecisionControls";
import ManualProposalDrawer from "../../components/TransferRecommendations/ManualProposalDrawer";
import DecisionLog from "../../components/TransferRecommendations/DecisionLog";

import PageHeader from "../../components/layout/PageHeader";
import { useAuth } from "../../context/AuthContext";
import { ACTIONS, inScope } from "../../config/roles";
import "./TransferRecommendations.css";

function loadState() {
  const defaults = createInitialTransferState();

  try {
    const raw = localStorage.getItem(
      TRANSFER_STORAGE_KEY
    );

    if (!raw) return defaults;

    const saved = JSON.parse(raw);

    if (
      Array.isArray(saved.items) &&
      Array.isArray(saved.log)
    ) {
      return saved;
    }
  } catch {
    // Invalid or unavailable browser storage.
  }

  return defaults;
}

export default function TransferRecommendationsPage() {
  const { user, can } = useAuth();
  const canDecideRole = can(ACTIONS.TRANSFER_DECIDE);
  // FR-24: decisions only on transfers that touch a warehouse in the user's scope.
  const canDecideOn = item =>
    canDecideRole &&
    Boolean(item) &&
    inScope(user, [item.sourceWarehouseId, item.destinationWarehouseId]);
  const canCreate = can(ACTIONS.TRANSFER_CREATE);
  const actor = user ? `${user.name} · ${user.role}` : undefined;

  const [state, setState] = useState(loadState);

  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("all");
  const [status, setStatus] = useState("all");

  const [selectedIndex, setSelectedIndex] =
    useState(0);

  const [drawerOpen, setDrawerOpen] =
    useState(false);

  const [message, setMessage] = useState("");

  // Save demo decisions and manual proposals.
  useEffect(() => {
    try {
      localStorage.setItem(
        TRANSFER_STORAGE_KEY,
        JSON.stringify(state)
      );
    } catch {
      // The UI can still work without persistence.
    }
  }, [state]);

  // Dismiss temporary messages.
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(
      () => setMessage(""),
      3500
    );

    return () => clearTimeout(timer);
  }, [message]);

  const filtered = useMemo(
    () =>
      filterRecommendations(
        state.items,
        search,
        priority,
        status
      ),
    [state.items, search, priority, status]
  );

  // Keep selection inside the filtered list.
  const safeIndex = Math.min(
    selectedIndex,
    Math.max(0, filtered.length - 1)
  );

  const selectedItem =
    filtered[safeIndex] || null;

  const resetSelection = () => {
    setSelectedIndex(0);
  };

  const approve = id => {
    const item = state.items.find(
      i => i.id === id
    );

    if (!canDecideOn(state.items.find(i => i.id === id))) {
      setMessage("This transfer is outside your role or warehouse scope.");
      return;
    }

    if (!item || !isTransferEligible(item)) {
      setMessage(
        "Approval blocked: safety requirements are not satisfied."
      );
      return;
    }

    const entry = makeDecisionEntry(
      item,
      "approved",
      "",
      actor
    );

    setState(prev => ({
      items: prev.items.map(i =>
        i.id === id
          ? { ...i, status: "approved" }
          : i
      ),
      log: [entry, ...prev.log],
    }));

    setMessage(
      `${id} approved. The transfer is queued for dispatch; stock moves only after dispatch.`
    );
  };

  const reject = (id, reason) => {
    const item = state.items.find(
      i => i.id === id
    );

    if (
      !canDecideOn(item) ||
      !item ||
      item.status !== "pending" ||
      !reason?.trim()
    ) {
      return;
    }

    const entry = makeDecisionEntry(
      item,
      "rejected",
      reason,
      actor
    );

    setState(prev => ({
      items: prev.items.map(i =>
        i.id === id
          ? { ...i, status: "rejected" }
          : i
      ),
      log: [entry, ...prev.log],
    }));

    setMessage(
      `${id} rejected. Decision recorded locally.`
    );
  };

  const createProposal = proposal => {
    setState(prev => ({
      ...prev,
      items: [proposal, ...prev.items],
    }));

    setSearch("");
    setPriority("all");
    setStatus("all");
    setSelectedIndex(0);

    setMessage(
      "Manual proposal created. Safety validation is required before approval."
    );
  };

  return (
    <div className="tr-page">
      <PageHeader
        eyebrow="Operations · Transfer coordination"
        title="Transfer"
        accent="Recommendations"
        description="Review proposed warehouse-to-warehouse transfers across the 62-warehouse network, check safety rules and record human decisions."
        badges={["Reference planner · MAPPO pending"]}
      />

      {/* KPI CARDS */}
      <TransferKPIs items={state.items} />

      {/* FILTERS */}
      <RecommendationFilters
        search={search}
        onSearchChange={value => {
          setSearch(value);
          resetSelection();
        }}
        priority={priority}
        onPriorityChange={value => {
          setPriority(value);
          resetSelection();
        }}
        status={status}
        onStatusChange={value => {
          setStatus(value);
          resetSelection();
        }}
        onNewProposal={canCreate ? () => setDrawerOpen(true) : undefined}
      />

      {/* ROW 1 — proposal | safety checks */}
      <div className="nf-row nf-row-2-1">
        <RecommendationDeck
          items={filtered}
          selectedIndex={safeIndex}
          onIndexChange={setSelectedIndex}
        />

        {selectedItem ? (
          <SafetyValidation item={selectedItem} />
        ) : (
          <section className="tr-panel tr-empty">
            <h2>No proposal selected</h2>
            <p>
              Change the filters to view a
              recommendation and its safety checks.
            </p>
          </section>
        )}
      </div>

      {/* ROW 2 — decision | governance | log */}
      <div className="nf-row nf-row-3">
        {selectedItem ? (
          <DecisionControls
            key={selectedItem.id}
            item={selectedItem}
            onApprove={approve}
            onReject={reject}
            canDecide={canDecideOn(selectedItem)}
            scopeBlocked={canDecideRole && !canDecideOn(selectedItem)}
          />
        ) : (
          <section className="tr-panel tr-empty">
            <h2>Decision controls</h2>
            <p>Select a proposal to approve or reject it.</p>
          </section>
        )}

        <section className="tr-panel tr-model-note">
          <div className="tr-panel-heading">
            <div>
              <span className="tr-overline">MODEL & GOVERNANCE</span>
              <h2>Human Review Required</h2>
              <p>How proposals are produced and checked.</p>
            </div>
          </div>

          <ul className="nf-checklist">
            <li>Proposals come from the stock-based reference planner until the MAPPO policy is deployed.</li>
            <li>Donor stock, lead time and report freshness are checked before approval is allowed.</li>
            <li>Blocked proposals keep their failed check so the reason stays visible.</li>
            <li>The server must re-validate live inventory and permissions on every approval.</li>
          </ul>
        </section>

        <DecisionLog entries={state.log} />
      </div>

      {/* MANUAL PROPOSAL DRAWER */}
      <ManualProposalDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onCreate={createProposal}
      />

      {/* STATUS TOAST */}
      {message && (
        <div
          className="tr-toast"
          role="status"
        >
          {message}

          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

    </div>
  );
}
