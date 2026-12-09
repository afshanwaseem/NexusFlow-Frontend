
import { useState } from "react";

import {
  isTransferEligible,
} from "../../utils/transferHelpers";

export default function DecisionControls({
  item,
  onApprove,
  onReject,
  canDecide = true,
  scopeBlocked = false,
}) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  if (!item) return null;

  const pending = item.status === "pending" && canDecide;
  const eligible = isTransferEligible(item);

  const submitReject = e => {
    e.preventDefault();

    if (reason.trim().length < 5) {
      setError(
        "Please enter a reason of at least 5 characters."
      );
      return;
    }

    onReject(item.id, reason.trim());
    setRejecting(false);
    setReason("");
    setError("");
  };

  return (
    <section className="tr-panel">
      <div className="tr-panel-heading">
        <div>
          <span className="tr-overline">
            HUMAN-IN-THE-LOOP
          </span>
          <h2>Decision Controls</h2>
          <p>
            {canDecide
              ? "Approve or reject this proposal."
              : scopeBlocked
                ? "Neither warehouse in this transfer is in your assigned scope."
                : "Your role can view proposals but not decide on them."}
          </p>
        </div>
      </div>

      {pending ? (
        <>
          <div className="tr-decision-buttons">
            <button
              type="button"
              className="tr-button approve"
              disabled={!eligible}
              onClick={() => onApprove(item.id)}
            >
              ✓ Approve Proposal
            </button>

            <button
              type="button"
              className="tr-button reject"
              onClick={() => {
                setRejecting(v => !v);
                setError("");
              }}
            >
              × Reject Proposal
            </button>
          </div>

          {!eligible && (
            <p className="tr-help">
              Approval is blocked because the
              proposal has failed or unverified
              safety checks.
            </p>
          )}

          {rejecting && (
            <form
              className="tr-rejection-form"
              onSubmit={submitReject}
            >
              <label htmlFor="tr-reject-reason">
                Rejection reason
              </label>

              <textarea
                id="tr-reject-reason"
                value={reason}
                rows={3}
                placeholder="Explain why this transfer should not proceed..."
                onChange={e =>
                  setReason(e.target.value)
                }
              />

              {error && (
                <p className="tr-error">{error}</p>
              )}

              <div className="tr-form-actions">
                <button
                  type="button"
                  className="tr-button"
                  onClick={() => setRejecting(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="tr-button reject"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          )}
        </>
      ) : (
        <div
          className={`tr-decision-complete ${
            item.status
          }`}
        >
          This proposal has been{" "}
          <strong>{item.status}</strong>.
          Its decision is recorded in the log.
        </div>
      )}

      <small className="tr-help">
        No real stock transfer, dispatch, or
        inventory adjustment is performed.
      </small>
    </section>
  );
}
