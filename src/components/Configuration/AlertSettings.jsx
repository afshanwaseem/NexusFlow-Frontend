import Select from "../common/Select";
function AlertSettings({ settings, onChange }) {
  const update = (key, value) => onChange("alerts", key, value);

  const alertOptions = [
    {
      key: "lowStockAlerts",
      title: "Low Stock Alerts",
      description: "Notify when inventory falls below the configured threshold.",
    },
    {
      key: "criticalStockAlerts",
      title: "Critical Stock Alerts",
      description: "Notify when inventory reaches a critical level.",
    },
    {
      key: "hoardingAlerts",
      title: "Potential Hoarding Alerts",
      description: "Notify when suspicious inventory accumulation is detected.",
    },
    {
      key: "transferAlerts",
      title: "Transfer Recommendation Alerts",
      description: "Notify when new transfer recommendations are generated.",
    },
  ];

  return (
    <div className="config-section-content">
      <div className="config-section-heading">
        <div>
          <h2>Alert Configuration</h2>
          <p>Set operational thresholds and control system notifications.</p>
        </div>
      </div>

      <div className="config-card">
        <div className="config-card-heading">
          <div>
            <h3>Network Risk Levels</h3>
            <p>Days of cover that colour a warehouse at risk or critical on the map and cards. Per-warehouse safety stock is set under Safety-Stock Thresholds.</p>
          </div>
        </div>

        <div className="config-form-grid">
          <label className="config-field">
            <span>At-risk threshold (days of cover)</span>
            <input
              type="number"
              min="0.5"
              step="0.5"
              max="60"
              value={settings.lowStockThreshold}
              onChange={(e) =>
                update("lowStockThreshold", e.target.value === "" ? "" : Number(e.target.value))
              }
            />
          </label>

          <label className="config-field">
            <span>Critical threshold (days of cover)</span>
            <input
              type="number"
              min="0.5"
              step="0.5"
              max="60"
              value={settings.criticalStockThreshold}
              onChange={(e) =>
                update("criticalStockThreshold", e.target.value === "" ? "" : Number(e.target.value))
              }
            />
          </label>
        </div>
      </div>

      <div className="config-card">
        <div className="config-card-heading">
          <div>
            <h3>Anomaly Detection Sensitivity</h3>
            <p>Choose how sensitive the anomaly alert configuration should be.</p>
          </div>
        </div>

        <label className="config-field config-field-compact">
          <span>Sensitivity Level</span>
          <Select
            value={settings.anomalySensitivity}
            onChange={(e) => update("anomalySensitivity", e.target.value)}
          >
            <option value="Low">Low – fewer alerts</option>
            <option value="Medium">Medium – balanced detection</option>
            <option value="High">High – more sensitive detection</option>
          </Select>
        </label>
      </div>

      <div className="config-card">
        <div className="config-card-heading">
          <div>
            <h3>Alert Notifications</h3>
            <p>Enable or disable individual alert categories.</p>
          </div>
        </div>

        <div className="config-toggle-list">
          {alertOptions.map((option) => (
            <div className="config-toggle-row" key={option.key}>
              <div>
                <strong>{option.title}</strong>
                <p>{option.description}</p>
              </div>

              <button
                type="button"
                className={`config-switch ${
                  settings[option.key] ? "enabled" : ""
                }`}
                onClick={() => update(option.key, !settings[option.key])}
                aria-pressed={settings[option.key]}
                aria-label={`Toggle ${option.title}`}
              >
                <span />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default AlertSettings;