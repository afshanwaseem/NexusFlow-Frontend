
import { MEDICINES } from "../../data/overviewData";
import {
  fmt,
  minDays,
  poolDays,
  status,
  statusClass,
  totalStock,
  Icon,
} from "./OverviewCommon";
import Select from "../common/Select";

export default function WarehouseCards({
  city,
  warehouses,
  medicine,
  onMedicine,
  risk,
  onRisk,
  query,
  onClear,
  onInspect,
  onExport,
}) {
  // No cards until a city is selected.
  if (!city) return null;

  const all = warehouses.filter(w => w.city === city);

  const list = all.filter(w => {
    const d =
      medicine === "All"
        ? minDays(w)
        : w.med[medicine]?.[1] ?? 0;

    const matchesRisk =
      risk === "All" || statusClass(d) === risk;

    const matchesQuery =
      !query ||
      `${w.id} ${w.label} ${w.city}`
        .toLowerCase()
        .includes(query.toLowerCase());

    return matchesRisk && matchesQuery;
  });

  return (
    <section
      className="nf-warehouses"
      id="nf-warehouses"
    >
      <div className="nf-warehouse-heading">
        <div>
          <div className="nf-eyebrow">
            WAREHOUSE INTELLIGENCE / {city.toUpperCase()}
          </div>

          <h2>{city} Warehouses</h2>

          <p>
            {all.length} separate warehouse
            {all.length === 1 ? "" : "s"} ·{" "}
            {fmt(
              all.reduce(
                (sum, w) => sum + totalStock(w),
                0
              )
            )}{" "}
            units · Select a card for details
          </p>
        </div>

        <div className="nf-warehouse-actions">
          <button
            className="nf-outline"
            onClick={() => onExport(city)}
          >
            <Icon name="download" size={15} />
            Export
          </button>

          <button
            className="nf-outline"
            onClick={onClear}
          >
            × Close city
          </button>
        </div>
      </div>

      <div className="nf-warehouse-filters">
        <label>
          Medicine
          <Select
            value={medicine}
            onChange={e => onMedicine(e.target.value)}
          >
            <option>All</option>
            {MEDICINES.map(m => (
              <option key={m}>{m}</option>
            ))}
          </Select>
        </label>

        <label>
          Stock status
          <Select
            value={risk}
            onChange={e => onRisk(e.target.value)}
          >
            <option value="All">All</option>
            <option value="healthy">Healthy</option>
            <option value="risk">At risk</option>
            <option value="critical">Critical</option>
          </Select>
        </label>
      </div>

      <div className="nf-warehouse-grid">
        {list.length ? (
          list.map(w => (
            <button
              key={w.id}
              className="nf-card nf-wh-card"
              onClick={() => onInspect(w)}
            >
              <div className="nf-wh-header">
                <div>
                  <div className="nf-wh-kicker">
                    {w.id} · {w.region} · “{w.area}”
                  </div>
                  <h3>{w.label}</h3>
                </div>

                <span
                  className={`nf-chip ${
                    statusClass(poolDays([w]))
                  }`}
                >
                  {status(poolDays([w]))} · {poolDays([w]).toFixed(1)}d
                </span>
              </div>

              <div className="nf-wh-metrics">
                <span>AVAILABLE STOCK</span>
                <strong>{fmt(totalStock(w))}</strong>
                <small>units across 3 medicines</small>
              </div>

              <div className="nf-medicines">
                {MEDICINES.filter(
                  m => medicine === "All" || medicine === m
                ).map(m => {
                  const [units, days] = w.med[m] || [0, 0];

                  return (
                    <div className="nf-med" key={m}>
                      <div className="nf-med-label">
                        <span>{m}</span>
                        <b>{fmt(units)} · {days}d</b>
                      </div>

                      <div className="nf-progress">
                        <span
                          className={statusClass(days)}
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(4, days / 22 * 100)
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="nf-wh-foot">
                {w.detail?.Dexal ? `${fmt(Object.values(w.detail).reduce((s, d) => s + d.inTransit, 0))} units in transit` : "Warehouse overview"}
                <span>View details →</span>
              </div>
            </button>
          ))
        ) : (
          <div className="nf-card nf-no-results">
            No warehouses match the selected filters.
          </div>
        )}
      </div>
    </section>
  );
}
