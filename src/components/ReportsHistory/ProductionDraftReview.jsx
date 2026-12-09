import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { CircleCheck, CircleX, Factory, TriangleAlert } from "lucide-react";

import Select from "../common/Select";
import { KpiCard, KpiGrid } from "../common/KpiCard";
import { productionDraft, PRODUCTION_STORAGE_KEY } from "../../data/productionData";
import { formatDate } from "../../data/overviewData";
import { useAuth } from "../../context/AuthContext";
import { ACTIONS } from "../../config/roles";

/*
  UC-10: the authorised Manufacturer Manager approves or rejects one specific
  production-draft revision. Every decision is logged with user, time, revision
  and comment (BR-7, BR-10). Approval is not production, shipment or receipt.
*/

const loadDecisions = () => {
  try {
    return JSON.parse(localStorage.getItem(PRODUCTION_STORAGE_KEY)) || [];
  } catch {
    return [];
  }
};

const fmt = n => Number(n).toLocaleString("en-US");

export default function ProductionDraftReview() {
  const { user, can } = useAuth();
  const canReview = can(ACTIONS.PRODUCTION_REVIEW);
  const draft = productionDraft;

  const [decisions, setDecisions] = useState(loadDecisions);
  const [medicine, setMedicine] = useState("all");
  const [onlyWarnings, setOnlyWarnings] = useState(false);
  const [dialog, setDialog] = useState(null);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(PRODUCTION_STORAGE_KEY, JSON.stringify(decisions));
    } catch {
      /* storage unavailable */
    }
  }, [decisions]);

  const current = decisions.find(d => d.draftId === draft.id && d.revision === draft.revision);
  const status = current ? current.decision : "pending";

  const rows = useMemo(
    () =>
      draft.rows.filter(
        r => (medicine === "all" || r.medicine === medicine) && (!onlyWarnings || r.timingWarning)
      ),
    [draft.rows, medicine, onlyWarnings]
  );

  const submit = e => {
    e.preventDefault();
    if (dialog === "rejected" && comment.trim().length < 5) {
      setError("Please give a reason of at least 5 characters.");
      return;
    }
    setDecisions(prev => [
      {
        id: `PDD-${Date.now().toString(36).toUpperCase()}`,
        draftId: draft.id,
        revision: draft.revision,
        decision: dialog,
        comment: comment.trim(),
        actor: `${user?.name} · ${user?.role}`,
        at: new Date().toISOString(),
        units: draft.totals.units,
      },
      ...prev,
    ]);
    setDialog(null);
    setComment("");
    setError("");
  };

  return (
    <>
      <KpiGrid label="Production draft summary">
        <KpiCard label="Draft lines" value={draft.totals.lines} hint="Warehouse × medicine needs" icon={Factory} tone="violet" />
        <KpiCard label="Units to produce" value={draft.totals.units} unit="units" hint="Remaining 13-week need" icon={CircleCheck} tone="blue" />
        <KpiCard label="Warehouses affected" value={draft.totals.warehouses} hint="Of 62 in the network" icon={Factory} tone="cyan" />
        <KpiCard label="Timing warnings" value={draft.totals.warnings} hint={`Needed within the ${draft.leadDays}-day lead time`} icon={TriangleAlert} tone="amber" />
      </KpiGrid>

      <div className="nf-row nf-row-2-1">
        <section className="rh-card pd-card">
          <div className="rh-card-head">
            <div>
              <span className="rh-eyebrow">PRODUCTION-REQUEST DRAFT</span>
              <h3>{draft.id} · revision {draft.revision}</h3>
              <p>
                Forecast {draft.forecastRun} · inventory as of {formatDate(draft.inventorySnapshot)} · pending
                transfers stay conditional
              </p>
            </div>
            <span className={`pd-status ${status}`}>
              {status === "pending" ? "Awaiting review" : status === "approved" ? "Approved" : "Rejected"}
            </span>
          </div>

          <div className="pd-tools">
            <Select size="sm" value={medicine} onChange={e => setMedicine(e.target.value)} aria-label="Filter by medicine">
              <option value="all">All medicines</option>
              {draft.byMedicine.map(m => (
                <option key={m.medicine} value={m.medicine}>{m.medicine}</option>
              ))}
            </Select>
            <label className="pd-toggle">
              <input type="checkbox" checked={onlyWarnings} onChange={e => setOnlyWarnings(e.target.checked)} />
              <span>Timing warnings only</span>
            </label>
            <span className="pd-count">{rows.length} lines</span>
          </div>

          <div className="rh-table-scroll pd-table">
            <table className="rh-table">
              <thead>
                <tr>
                  <th>Week</th>
                  <th>Warehouse</th>
                  <th>Medicine</th>
                  <th>Supply</th>
                  <th>Demand</th>
                  <th>Draft units</th>
                  <th>Required by</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(r => (
                  <tr key={r.key}>
                    <td>Week {r.week}</td>
                    <td>
                      <strong>{r.warehouseId}</strong> · {r.city}
                    </td>
                    <td>{r.medicine}</td>
                    <td>{fmt(r.supply)}</td>
                    <td>{fmt(r.demand13)}</td>
                    <td><strong>{fmt(r.units)}</strong></td>
                    <td>
                      {formatDate(r.requiredBy)}
                      {r.timingWarning && <span className="pd-warn">Timing warning</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="nf-stack">
          <section className="rh-card pd-card">
            <div className="rh-card-head">
              <div>
                <span className="rh-eyebrow">MANUFACTURER SUMMARY</span>
                <h3>Need by medicine</h3>
                <p>Units to produce over the 13-week horizon. Supply = reported stock + in transit; demand = 13-week P50.</p>
              </div>
            </div>
            <div className="pd-summary">
              {draft.byMedicine.map(m => (
                <div key={m.medicine} className="pd-summary-row">
                  <div>
                    <strong>{m.medicine}</strong>
                    <small>{m.lines} lines · {m.warnings} timing warnings</small>
                  </div>
                  <b>{fmt(m.units)}</b>
                </div>
              ))}
            </div>
          </section>

          <section className="rh-card pd-card">
            <div className="rh-card-head">
              <div>
                <span className="rh-eyebrow">HUMAN-IN-THE-LOOP</span>
                <h3>Review this revision</h3>
                <p>
                  {canReview
                    ? "Approve or reject revision " + draft.revision + ". Changed inputs create a new revision."
                    : "Only an authorised Manufacturer Manager can decide on production drafts."}
                </p>
              </div>
            </div>

            <div className="pd-body">
              <div className="pd-actions">
                <button
                  type="button"
                  className="nf-btn nf-btn-primary"
                  disabled={!canReview || status !== "pending"}
                  onClick={() => { setDialog("approved"); setError(""); }}
                >
                  <CircleCheck size={15} /> Approve this revision
                </button>
                <button
                  type="button"
                  className="nf-btn pd-reject"
                  disabled={!canReview || status !== "pending"}
                  onClick={() => { setDialog("rejected"); setError(""); }}
                >
                  <CircleX size={15} /> Reject with comment
                </button>
              </div>

              <div className="pd-log">
                {decisions.length === 0 && <p className="pd-empty">No decisions recorded yet.</p>}
                {decisions.map(d => (
                  <div key={d.id} className="pd-log-item">
                    <span className={`pd-status ${d.decision}`}>{d.decision === "approved" ? "Approved" : "Rejected"}</span>
                    <div>
                      <strong>{d.draftId} · rev {d.revision}</strong>
                      <small>{d.actor} · {new Date(d.at).toLocaleString("en-GB")}</small>
                      {d.comment && <em>“{d.comment}”</em>}
                    </div>
                  </div>
                ))}
              </div>

              <small className="pd-fine">
                Approval is audited; it does not confirm factory production, shipment or stock receipt.
              </small>
            </div>
          </section>
        </div>
      </div>

      {dialog &&
        createPortal(
          <div className="pd-modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setDialog(null); }}>
            <form className="pd-modal" role="dialog" aria-modal="true" aria-labelledby="pd-modal-title" onSubmit={submit}>
              <span className="rh-eyebrow">{draft.id} · REVISION {draft.revision}</span>
              <h2 id="pd-modal-title">{dialog === "approved" ? "Approve this revision" : "Reject this revision"}</h2>
              <p>
                {fmt(draft.totals.units)} units across {draft.totals.lines} lines. Your name, the time, the
                revision and your comment are saved to the decision log.
              </p>
              <label htmlFor="pd-comment">Comment {dialog === "rejected" ? "(required)" : "(optional)"}</label>
              <textarea
                id="pd-comment"
                autoFocus
                rows={4}
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Inputs checked, timing concerns, or reason for rejection…"
              />
              {error && <p className="pd-error" role="alert">{error}</p>}
              <div className="pd-modal-actions">
                <button type="button" className="nf-btn" onClick={() => setDialog(null)}>Cancel</button>
                <button type="submit" className={`nf-btn ${dialog === "approved" ? "nf-btn-primary" : "pd-reject"}`}>
                  {dialog === "approved" ? "Approve" : "Reject"}
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </>
  );
}
