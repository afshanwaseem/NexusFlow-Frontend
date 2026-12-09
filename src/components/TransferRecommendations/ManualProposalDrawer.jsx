
import { useState } from "react";

import {
  MEDICINES,
} from "../../data/overviewData";

import {
  warehouses,
  makeManualProposal,
} from "../../utils/transferHelpers";
import Select from "../common/Select";

const defaultForm = {
  sourceWarehouseId: "",
  destinationWarehouseId: "",
  medicine: MEDICINES[0],
  quantity: "",
  priority: "medium",
  estimatedArrival: "",
  reason: "",
};

export default function ManualProposalDrawer({
  open,
  onClose,
  onCreate,
}) {
  const [form, setForm] = useState(defaultForm);
  const [error, setError] = useState("");

  if (!open) return null;

  const update = (key, value) =>
    setForm(prev => ({
      ...prev,
      [key]: value,
    }));

  const submit = e => {
    e.preventDefault();

    try {
      const proposal = makeManualProposal(form);
      onCreate(proposal);
      setForm(defaultForm);
      setError("");
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div
      className="tr-drawer-backdrop"
      onMouseDown={e => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <aside
        className="tr-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Create manual transfer proposal"
      >
        <div className="tr-drawer-head">
          <div>
            <span className="tr-overline">
              MANUAL PLANNING
            </span>
            <h2>New Transfer Proposal</h2>
          </div>

          <button
            type="button"
            className="tr-icon-button"
            onClick={onClose}
            aria-label="Close drawer"
          >
            ×
          </button>
        </div>

        <p className="tr-help">
          This creates a pending proposal for review.
          Approval remains blocked until the
          required safety checks are validated.
        </p>

        <form
          className="tr-drawer-form"
          onSubmit={submit}
        >
          <label>
            Source warehouse
            <Select
              required
              value={form.sourceWarehouseId}
              onChange={e =>
                update(
                  "sourceWarehouseId",
                  e.target.value
                )
              }
            >
              <option value="">
                Select source
              </option>

              {warehouses.map(w => (
                <option key={w.id} value={w.id}>
                  {w.id} · {w.city}
                </option>
              ))}
            </Select>
          </label>

          <label>
            Destination warehouse
            <Select
              required
              value={form.destinationWarehouseId}
              onChange={e =>
                update(
                  "destinationWarehouseId",
                  e.target.value
                )
              }
            >
              <option value="">
                Select destination
              </option>

              {warehouses.map(w => (
                <option key={w.id} value={w.id}>
                  {w.id} · {w.city}
                </option>
              ))}
            </Select>
          </label>

          <label>
            Medicine
            <Select
              value={form.medicine}
              onChange={e =>
                update("medicine", e.target.value)
              }
            >
              {MEDICINES.map(m => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Select>
          </label>

          <label>
            Quantity (units)
            <input
              type="number"
              required
              min="1"
              step="1"
              value={form.quantity}
              onChange={e =>
                update("quantity", e.target.value)
              }
            />
          </label>

          <label>
            Priority
            <Select
              value={form.priority}
              onChange={e =>
                update("priority", e.target.value)
              }
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </Select>
          </label>

          <label>
            Proposed arrival date
            <input
              type="date"
              value={form.estimatedArrival}
              onChange={e =>
                update(
                  "estimatedArrival",
                  e.target.value
                )
              }
            />
          </label>

          <label>
            Planning rationale
            <textarea
              rows={4}
              value={form.reason}
              placeholder="Why is this transfer needed?"
              onChange={e =>
                update("reason", e.target.value)
              }
            />
          </label>

          {error && (
            <p className="tr-error">{error}</p>
          )}

          <div className="tr-form-actions">
            <button
              type="button"
              className="tr-button"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="tr-button primary"
            >
              Create Proposal
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
