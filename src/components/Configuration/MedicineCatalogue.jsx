/* FR-23: maintain the medicine catalogue. SRS 1.1 limits scope to three medicines. */
function MedicineCatalogue({ medicines, onChange }) {
  const names = medicines.map(m => m.name.trim().toLowerCase());

  return (
    <div className="config-section-content">
      <div className="config-section-heading">
        <div>
          <h2>Medicine Catalogue</h2>
          <p>Medicines NexusFlow forecasts, transfers and reviews. Codes stay fixed; display names are saved with the configuration and reach the screens once the API serves the catalogue.</p>
        </div>
        <span className="config-count-label">{medicines.length} medicines</span>
      </div>

      <div className="config-card">
        <div className="config-card-heading">
          <div>
            <h3>Medicines in scope</h3>
            <p>Names must be non-empty and unique.</p>
          </div>
        </div>

        <div className="config-table-wrapper">
          <table className="config-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Display name</th>
                <th>Forecast</th>
                <th>Transfers</th>
                <th>Hoarding review</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {medicines.map((m, i) => {
                const name = m.name.trim().toLowerCase();
                const error = !name
                  ? "Name is required"
                  : names.indexOf(name) !== i
                    ? "Name already used"
                    : "";
                return (
                  <tr key={m.id}>
                    <td><span className="config-code">{m.code}</span></td>
                    <td>
                      <input
                        type="text"
                        className={`config-input ${error ? "is-invalid" : ""}`}
                        value={m.name}
                        onChange={e => onChange(m.id, e.target.value)}
                        aria-label={`Display name for ${m.code}`}
                        aria-invalid={Boolean(error)}
                      />
                      {error && <small className="config-error">{error}</small>}
                    </td>
                    <td>13-week P10/P50/P90</td>
                    <td>Enabled</td>
                    <td>Enabled</td>
                    <td><span className="config-status config-status-active">{m.status}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="config-notice">
        <span className="config-notice-icon">ⓘ</span>
        <div>
          <strong>Adding medicines</strong>
          <p>
            The SRS limits the catalogue to Cili-penem, Dexal and Bio-cort. New medicines need
            forecasting and detector support before they can be added here.
          </p>
        </div>
      </div>
    </div>
  );
}

export default MedicineCatalogue;
