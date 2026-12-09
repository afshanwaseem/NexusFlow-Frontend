import { useMemo, useState } from "react";
import Select from "../common/Select";
import { NETWORK, REGIONS } from "../../data/overviewData";

/* FR-23: safety-stock thresholds (days of cover) per warehouse and medicine. */
function ThresholdSettings({ thresholds, medicines, onChange, onApplyAll }) {
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("all");
  const [bulkMedicine, setBulkMedicine] = useState(medicines[0]?.id || "");
  const [bulkValue, setBulkValue] = useState(3);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return NETWORK.warehouses.filter(
      w =>
        (region === "all" || w.province === region) &&
        (!q || `${w.id} ${w.label} ${w.city}`.toLowerCase().includes(q))
    );
  }, [search, region]);

  const invalid = v => v === "" || !Number.isFinite(Number(v)) || Number(v) < 0 || Number(v) > 60;

  return (
    <div className="config-section-content">
      <div className="config-section-heading">
        <div>
          <h2>Safety-Stock Thresholds</h2>
          <p>Days of cover each warehouse must keep for each medicine. Used by transfer checks and Warehouse Detail.</p>
        </div>
        <span className="config-count-label">{NETWORK.warehouses.length} warehouses × {medicines.length} medicines</span>
      </div>

      <div className="config-card">
        <div className="config-card-heading">
          <div>
            <h3>Set one value for every warehouse</h3>
            <p>Applies the value to the chosen medicine across the whole network.</p>
          </div>
        </div>
        <div className="config-bulk">
          <Select size="sm" value={bulkMedicine} onChange={e => setBulkMedicine(e.target.value)} aria-label="Medicine to update">
            {medicines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </Select>
          <input
            type="number"
            className="config-input"
            min="0"
            max="60"
            step="0.5"
            value={bulkValue}
            onChange={e => setBulkValue(e.target.value)}
            aria-label="Safety-stock days"
          />
          <span className="config-unit">days</span>
          <button
            type="button"
            className="nf-btn"
            disabled={invalid(bulkValue)}
            onClick={() => onApplyAll(bulkMedicine, Number(bulkValue))}
          >
            Apply to all 62
          </button>
        </div>
      </div>

      <div className="config-card">
        <div className="config-card-heading config-card-heading-tools">
          <div>
            <h3>Per warehouse</h3>
            <p>{shown.length} of {NETWORK.warehouses.length} shown · values from 0 to 60 days</p>
          </div>
          <div className="config-table-tools">
            <input
              type="search"
              className="config-input"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search code or city…"
              aria-label="Search warehouses"
            />
            <Select size="sm" value={region} onChange={e => setRegion(e.target.value)} aria-label="Filter by region">
              <option value="all">All regions</option>
              {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
            </Select>
          </div>
        </div>

        <div className="config-table-wrapper config-table-tall">
          <table className="config-table">
            <thead>
              <tr>
                <th>Warehouse</th>
                <th>City</th>
                {medicines.map(m => <th key={m.id}>{m.name} (days)</th>)}
              </tr>
            </thead>
            <tbody>
              {shown.map(w => (
                <tr key={w.id}>
                  <td><span className="config-code">{w.id}</span></td>
                  <td>{w.city}</td>
                  {medicines.map(m => {
                    const value = thresholds[w.id]?.[m.id] ?? "";
                    return (
                      <td key={m.id}>
                        <input
                          type="number"
                          min="0"
                          max="60"
                          step="0.5"
                          className={`config-input config-cell-input ${invalid(value) ? "is-invalid" : ""}`}
                          value={value}
                          onChange={e => onChange(w.id, m.id, e.target.value === "" ? "" : Number(e.target.value))}
                          aria-label={`${w.id} ${m.name} safety-stock days`}
                          aria-invalid={invalid(value)}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ThresholdSettings;
