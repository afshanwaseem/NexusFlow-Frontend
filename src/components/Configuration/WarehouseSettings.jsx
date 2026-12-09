import { useMemo, useState } from "react";
import { REGIONS } from "../../data/overviewData";
import Select from "../common/Select";

function WarehouseSettings({ warehouses, onWarehouseChange }) {
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("all");

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return warehouses.filter(
      (w) =>
        (region === "all" || w.province === region) &&
        (!q || `${w.code} ${w.name} ${w.city} ${w.area}`.toLowerCase().includes(q))
    );
  }, [warehouses, search, region]);

  const eligible = warehouses.filter((w) => w.transferEligible).length;

  return (
    <div className="config-section-content">
      <div className="config-section-heading">
        <div>
          <h2>Warehouse Management</h2>
          <p>Warehouse register: location, service area, capacity and transfer eligibility.</p>
        </div>

        <span className="config-count-label">
          {warehouses.length} warehouses · {eligible} transfer-eligible
        </span>
      </div>

      <div className="config-card">
        <div className="config-card-heading config-card-heading-tools">
          <div>
            <h3>Registered Warehouses</h3>
            <p>{shown.length} of {warehouses.length} shown</p>
          </div>

          <div className="config-table-tools">
            <input
              type="search"
              className="config-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code, city or area…"
              aria-label="Search warehouses"
            />
            <Select
              className="config-input"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              aria-label="Filter by region"
            >
              <option value="all">All regions</option>
              {REGIONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </Select>
          </div>
        </div>

        <div className="config-table-wrapper config-table-tall">
          <table className="config-table">
            <thead>
              <tr>
                <th>Warehouse</th>
                <th>Code</th>
                <th>Region</th>
                <th>Service area</th>
                <th>Capacity</th>
                <th>Transfers</th>
              </tr>
            </thead>

            <tbody>
              {shown.map((warehouse) => (
                <tr key={warehouse.id}>
                  <td>
                    <div className="config-warehouse-name">
                      <span className="config-warehouse-icon">⌂</span>
                      <div>
                        <strong>{warehouse.name}</strong>
                        <small>{warehouse.city} · {warehouse.lat.toFixed(2)}°N {warehouse.lon.toFixed(2)}°E</small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span className="config-code">{warehouse.code}</span>
                  </td>

                  <td>{warehouse.province}</td>

                  <td>
                    {warehouse.area}
                    {warehouse.reviewArea && (
                      <span className="config-review-flag" title="Area label differs from distributor name; needs review">
                        review
                      </span>
                    )}
                  </td>

                  <td>{warehouse.capacity.toLocaleString()} units</td>

                  <td>
                    <label className="config-switch-inline">
                      <input
                        type="checkbox"
                        checked={warehouse.transferEligible}
                        onChange={(e) =>
                          onWarehouseChange(warehouse.id, "transferEligible", e.target.checked)
                        }
                        aria-label={`${warehouse.code} transfer eligible`}
                      />
                      <span>{warehouse.transferEligible ? "Eligible" : "Excluded"}</span>
                    </label>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="config-table-footer">
          <span>Capacity = storage capacity summed over the 3 medicines.</span>
          <span>Coordinates are GeoNames town points, not exact warehouse sites.</span>
        </div>
      </div>

      <div className="config-notice">
        <span className="config-notice-icon">ⓘ</span>
        <div>
          <strong>Network register</strong>
          <p>
            The 62 warehouses are maintained centrally. Eligibility changes take effect
            when configuration is saved.
          </p>
        </div>
      </div>
    </div>
  );
}

export default WarehouseSettings;
