
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MEDICINES } from "../../data/overviewData";
import {
  Icon,
  fmt,
  minDays,
  status,
  statusClass,
  totalStock,
} from "./OverviewCommon";
import Select from "../common/Select";

function WarehouseDetail({ warehouse }) {
  const w = warehouse;

  return (
    <>
      <div className="nf-drawer-note">
        Reported stock from the latest warehouse report
        (reports arrive up to 7 days late).
      </div>

      <div className="nf-drawer-card">
        <div className="nf-wh-kicker">
          {w.id} · {w.city} · {w.province}
        </div>

        <h3>{w.label}</h3>

        <div className="nf-drawer-number">
          {fmt(totalStock(w))} <small>total units</small>
        </div>

        <span className={`nf-chip ${statusClass(minDays(w))}`}>
          {status(minDays(w))} · minimum {minDays(w)} days
        </span>
      </div>

      <div className="nf-drawer-card">
        <h3>Medicine inventory</h3>

        {MEDICINES.map(m => (
          <div className="nf-drawer-row" key={m}>
            <span>{m}</span>
            <strong>
              {fmt(w.med[m]?.[0] || 0)} units{" "}
              <small>({w.med[m]?.[1] || 0} days · cap {fmt(w.detail?.[m]?.capacity || 0)})</small>
            </strong>
          </div>
        ))}
      </div>

      <div className="nf-drawer-card">
        <h3>Weekly demand forecast</h3>
        <p>
          Baseline forecast (26-week empirical quantiles),
          per week, for the next 13 weeks.
        </p>

        {MEDICINES.map(m => {
          const f = w.detail?.[m]?.forecast?.[0] || [0, 0, 0];
          return (
            <div className="nf-drawer-row" key={`fc-${m}`}>
              <span>{m}</span>
              <strong>
                {fmt(f[1])} <small>P50 · {fmt(f[0])}–{fmt(f[2])}</small>
              </strong>
            </div>
          );
        })}

        <Link className="nf-drawer-link" to={`/stock-levels?warehouse=${w.id}`}>
          Open full forecast →
        </Link>
      </div>
    </>
  );
}

function WarehouseEditor({
  cities,
  warehouses,
  onUpdate,
}) {
  const [city, setCity] = useState(cities[0].name);
  const [label, setLabel] = useState("");
  const [error, setError] = useState("");

  const rename = (id, name) => {
    onUpdate(prev =>
      prev.map(w =>
        w.id === id ? { ...w, label: name } : w
      )
    );
  };

  const add = e => {
    e.preventDefault();

    const name = label.trim();

    if (!name) {
      setError("Enter a warehouse name.");
      return;
    }

    const prefix = {
      Karachi: "KHI",
      Lahore: "LHE",
      Islamabad: "ISB",
      Multan: "MUX",
      Peshawar: "PEW",
    }[city];

    const taken = new Set(
      warehouses.map(w => w.id)
    );

    let i = 1;

    while (taken.has(`${prefix}-W${i}`)) {
      i++;
    }

    const newWarehouse = {
      id: `${prefix}-W${i}`,
      label: name,
      city,
      owner: "Own",
      med: Object.fromEntries(
        MEDICINES.map(m => [m, [0, 0]])
      ),
    };

    onUpdate(prev => [...prev, newWarehouse]);

    setLabel("");
    setError("");
  };

  return (
    <>
      <div className="nf-drawer-note">
        Sample display names and example warehouses
        can be edited. IDs remain stable.
      </div>

      <div className="nf-drawer-card">
        <h3>Edit warehouse names</h3>

        <label className="nf-field">
          Choose city
          <Select
            value={city}
            onChange={e => setCity(e.target.value)}
          >
            {cities.map(c => (
              <option key={c.name}>{c.name}</option>
            ))}
          </Select>
        </label>

        {warehouses
          .filter(w => w.city === city)
          .map(w => (
            <label className="nf-field" key={w.id}>
              {w.id}
              <input
                value={w.label}
                onChange={e =>
                  rename(w.id, e.target.value)
                }
              />
            </label>
          ))}
      </div>

      <form className="nf-drawer-card" onSubmit={add}>
        <h3>Add sample warehouse</h3>

        <label className="nf-field">
          Display name
          <input
            placeholder="Example: New city warehouse"
            value={label}
            onChange={e => setLabel(e.target.value)}
          />
        </label>

        {error && <p className="nf-error">{error}</p>}

        <p>
          New warehouses start at 0 stock until data
          is entered. They will appear in the selected city.
        </p>

        <button type="submit" className="nf-primary">
          <Icon name="plus" size={16} />
          Add Warehouse
        </button>
      </form>
    </>
  );
}

function TransferDraft({ warehouses, onSave }) {
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [medicine, setMedicine] = useState(MEDICINES[0]);
  const [qty, setQty] = useState("");
  const [error, setError] = useState("");

  const save = e => {
    e.preventDefault();

    const units = Number(qty);

    const s = warehouses.find(
      w => w.id === source
    );

    if (!source || !destination) {
      setError("Choose both warehouses.");
      return;
    }

    if (source === destination) {
      setError("Source and destination must differ.");
      return;
    }

    if (!Number.isFinite(units) || units <= 0) {
      setError("Quantity must be greater than zero.");
      return;
    }

    if (!Number.isInteger(units)) {
      setError("Quantity must be a whole number of units.");
      return;
    }

    if (units > (s?.med[medicine]?.[0] || 0)) {
      setError(
        "Requested quantity exceeds reported source stock."
      );
      return;
    }

    setError("");

    onSave({
      id: `DRAFT-${Date.now()}`,
      source,
      destination,
      medicine,
      quantity: units,
      createdAt: new Date().toLocaleString("en-PK"),
      status: "Draft only — not approved",
    });
  };

  return (
    <form className="nf-drawer-card" onSubmit={save}>
      <div className="nf-drawer-note">
        This saves a draft proposal. A stock check,
        forecast validation and human approval are
        required before the transfer can be approved.
      </div>

      <label className="nf-field">
        Source warehouse
        <Select
          value={source}
          onChange={e => setSource(e.target.value)}
        >
          <option value="">Select source</option>
          {warehouses.map(w => (
            <option value={w.id} key={w.id}>
              {w.id} · {w.label}
            </option>
          ))}
        </Select>
      </label>

      <label className="nf-field">
        Destination warehouse
        <Select
          value={destination}
          onChange={e => setDestination(e.target.value)}
        >
          <option value="">Select destination</option>
          {warehouses.map(w => (
            <option value={w.id} key={w.id}>
              {w.id} · {w.label}
            </option>
          ))}
        </Select>
      </label>

      <label className="nf-field">
        Medicine
        <Select
          value={medicine}
          onChange={e => setMedicine(e.target.value)}
        >
          {MEDICINES.map(m => (
            <option key={m}>{m}</option>
          ))}
        </Select>
      </label>

      <label className="nf-field">
        Quantity (units)
        <input
          type="number"
          min="1"
          step="1"
          value={qty}
          onChange={e => setQty(e.target.value)}
        />
      </label>

      {error && <p className="nf-error">{error}</p>}

      <button
        className="nf-primary"
        type="submit"
      >
        Save Draft (No Dispatch)
      </button>
    </form>
  );
}

export default function OverviewDrawer({
  panel,
  onClose,
  cities,
  warehouses,
  onUpdate,
  onSave,
  drafts,
}) {
  useEffect(() => {
    if (!panel) return;

    const key = e => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", key);

    return () =>
      document.removeEventListener("keydown", key);
  }, [panel, onClose]);

  if (!panel) return null;

  const titles = {
    warehouse: "Warehouse details",
    edit: "Edit sample warehouses",
    transfer: "Manual transfer proposal",
    drafts: "Saved transfer drafts",
    preview: "Screen preview",
  };

  return (
    <div
      className="nf-overlay"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        className="nf-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={titles[panel.type]}
      >
        <header className="nf-drawer-header">
          <div>
            <div className="nf-eyebrow">
              NEXUSFLOW / CONTROL PANEL
            </div>
            <h2>{titles[panel.type]}</h2>
          </div>

          <button
            className="nf-icon-btn"
            onClick={onClose}
            title="Close"
          >
            <Icon name="close" />
          </button>
        </header>

        <div className="nf-drawer-body">
          {panel.type === "warehouse" && (
            <WarehouseDetail
              warehouse={panel.warehouse}
            />
          )}

          {panel.type === "edit" && (
            <WarehouseEditor
              cities={cities}
              warehouses={warehouses}
              onUpdate={onUpdate}
            />
          )}

          {panel.type === "transfer" && (
            <TransferDraft
              warehouses={warehouses}
              onSave={onSave}
            />
          )}

          {panel.type === "drafts" && (
            <div className="nf-drawer-card">
              {drafts.length ? (
                drafts.map(d => (
                  <div className="nf-draft" key={d.id}>
                    <b>
                      {d.source} → {d.destination}
                    </b>
                    <span>
                      {d.medicine} · {fmt(d.quantity)} units
                    </span>
                    <small>
                      {d.status} · {d.createdAt}
                    </small>
                  </div>
                ))
              ) : (
                <p>No transfer drafts saved yet.</p>
              )}
            </div>
          )}

          {panel.type === "preview" && (
            <div className="nf-drawer-card">
              <h3>{panel.name}</h3>
              <p>
                The Overview screen is functional;
                this separate page has not yet been
                connected to the current React app.
              </p>
              <p>
                No real operational action has been taken.
              </p>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
