
import { useEffect, useState } from "react";

import {
  MEDICINES,
} from "../../data/overviewData";

import {
  coverageStatus,
  formatUnits,
  getMedicineStock,
  clamp,
} from "../../utils/forecastHelpers";

export default function InventoryCoverage({
  warehouse,
  medicine,
  onMedicineChange,
  thresholds,
  onSaveThresholds,
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(thresholds);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!editing) {
      setDraft(thresholds);
    }
  }, [thresholds, editing]);

  const selected = getMedicineStock(
    warehouse,
    medicine
  );

  const status = coverageStatus(
    selected.days,
    thresholds[medicine]
  );

  const label =
    status === "critical"
      ? "CRITICAL"
      : status === "risk"
        ? "AT RISK"
        : "HEALTHY";

  const save = e => {
    e.preventDefault();

    const values = {};

    for (const m of MEDICINES) {
      const n = Number(draft[m]);

      if (
        !Number.isFinite(n) ||
        n < 1 ||
        n > 90
      ) {
        setError(
          "Enter safety targets between 1 and 90 days for all three medicines."
        );
        return;
      }

      values[m] = n;
    }

    onSaveThresholds(values);
    setEditing(false);
    setError("");
  };

  return (
    <section className="wd-glass wd-panel wd-inventory">
      <div className="wd-panel-head">
        <div>
          <span className="wd-eyebrow">
            WAREHOUSE OPERATIONS / INVENTORY
          </span>
          <h2>Inventory & Coverage</h2>
        </div>

        <span className="wd-caption-pill cyan">
          REPORTED STOCK
        </span>
      </div>

      <div className="wd-inventory-identity">
        <span className="wd-mono">
          {warehouse.id} · {warehouse.city.toUpperCase()}
        </span>

        <strong>{warehouse.label}</strong>

        <small>
          {warehouse.province} · service area “{warehouse.area}”
        </small>
      </div>

      <div className="wd-inventory-summary">
        <div>
          <span>SELECTED STOCK</span>
          <strong>
            {formatUnits(selected.units)}
          </strong>
          <small>
            units · {medicine}
          </small>
        </div>

        <div>
          <span>STOCK COVERAGE</span>
          <strong>
            {selected.days.toFixed(1)}d
          </strong>
          <small>
            Safety target {thresholds[medicine]}d
          </small>
        </div>

        <span className={`wd-risk-pill ${status}`}>
          ● {label}
        </span>
      </div>

      <div className="wd-inventory-section-title">
        <span>MEDICINE STOCK & SAFETY LIMITS</span>

        {onSaveThresholds ? (
          <button
            className="wd-small-btn"
            type="button"
            aria-expanded={editing}
            onClick={() => {
              setEditing(v => !v);
              setError("");
              setDraft(thresholds);
            }}
          >
            {editing ? "Close editor" : "⚙ Edit thresholds"}
          </button>
        ) : (
          <span className="wd-threshold-source" title="Set by the System Administrator in Configuration">
            Set in Configuration
          </span>
        )}
      </div>

      <div className="wd-medicine-rows">
        {MEDICINES.map(m => {
          const { units, days } =
            getMedicineStock(warehouse, m);

          const safeDays =
            Number(thresholds[m]) || 7;

          const st = coverageStatus(
            days,
            safeDays
          );

          const width = clamp(
            (days / (safeDays * 2)) * 100,
            1,
            100
          );

          return (
            <button
              className={`wd-medicine-row ${
                m === medicine ? "selected" : ""
              }`}
              key={m}
              type="button"
              onClick={() => onMedicineChange(m)}
            >
              <div className="wd-medicine-label">
                <strong>{m}</strong>

                <span className={`wd-risk-pill ${st}`}>
                  {st === "critical"
                    ? "Critical"
                    : st === "risk"
                      ? "Below target"
                      : "Healthy"}
                </span>
              </div>

              <div className="wd-medicine-values">
                <span>
                  {formatUnits(units)} units
                </span>

                <b>{days}d cover</b>
              </div>

              <div className="wd-coverage-track">
                <span
                  className={`wd-coverage-fill ${st}`}
                  style={{ width: `${width}%` }}
                />

                <i
                  title={`Safety target: ${safeDays} days`}
                />
              </div>

              <small>
                Target: {safeDays} days
              </small>
            </button>
          );
        })}
      </div>

      {editing && (
        <form
          className="wd-threshold-form"
          onSubmit={save}
        >
          <strong>
            Edit safety coverage targets
          </strong>

          <p>
            Targets are stored locally in your browser
            for this prototype.
          </p>

          {MEDICINES.map(m => (
            <label key={m}>
              <span>{m}</span>

              <input
                type="number"
                min="1"
                max="90"
                step="1"
                value={draft[m] ?? ""}
                onChange={e =>
                  setDraft(d => ({
                    ...d,
                    [m]: e.target.value,
                  }))
                }
              />
            </label>
          ))}

          {error && (
            <p className="wd-form-error">
              {error}
            </p>
          )}

          <div className="wd-form-actions">
            <button
              type="button"
              className="wd-btn"
              onClick={() => setEditing(false)}
            >
              Cancel
            </button>

            <button
              className="wd-btn primary"
              type="submit"
            >
              Save targets
            </button>
          </div>
        </form>
      )}

      <p className="wd-footnote">
        Safety-stock days are set per warehouse and
        medicine by the System Administrator
        (Configuration); target coverage is 22 days.
      </p>
    </section>
  );
}
