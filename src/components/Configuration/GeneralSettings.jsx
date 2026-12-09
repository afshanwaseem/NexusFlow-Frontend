import Select from "../common/Select";
function GeneralSettings({ settings, onChange }) {
  const update = (key, value) => onChange("general", key, value);

  return (
    <div className="config-section-content">
      <div className="config-section-heading">
        <div>
          <h2>General Settings</h2>
          <p>Manage basic system information and application preferences.</p>
        </div>
      </div>

      <div className="config-card">
        <div className="config-card-heading">
          <div>
            <h3>System Information</h3>
            <p>Basic information about your NexusFlow installation.</p>
          </div>
          <span className="config-card-icon">⚙</span>
        </div>

        <div className="config-form-grid">
          <label className="config-field">
            <span>System Name</span>
            <input
              value={settings.systemName}
              onChange={(e) => update("systemName", e.target.value)}
              placeholder="Enter system name"
            />
          </label>

          <label className="config-field">
            <span>Organization Name</span>
            <input
              value={settings.organization}
              onChange={(e) => update("organization", e.target.value)}
              placeholder="Enter organization name"
            />
          </label>

          <label className="config-field">
            <span>Timezone</span>
            <Select
              value={settings.timezone}
              onChange={(e) => update("timezone", e.target.value)}
            >
              <option value="Asia/Karachi">Asia/Karachi (PKT)</option>
              <option value="Asia/Dubai">Asia/Dubai (GST)</option>
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="UTC">UTC</option>
            </Select>
          </label>

          <label className="config-field">
            <span>Date Format</span>
            <Select
              value={settings.dateFormat}
              onChange={(e) => update("dateFormat", e.target.value)}
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </Select>
          </label>
        </div>
      </div>

      <div className="config-card">
        <div className="config-card-heading">
          <div>
            <h3>Dashboard Preferences</h3>
            <p>Configure how frequently dashboard data is refreshed.</p>
          </div>
        </div>

        <div className="config-form-grid">
          <label className="config-field">
            <span>Dashboard Refresh Interval</span>
            <Select
              value={settings.refreshInterval}
              onChange={(e) => update("refreshInterval", e.target.value)}
            >
              <option value="1">Every 1 minute</option>
              <option value="5">Every 5 minutes</option>
              <option value="10">Every 10 minutes</option>
              <option value="15">Every 15 minutes</option>
              <option value="30">Every 30 minutes</option>
            </Select>
          </label>

          <label className="config-field">
            <span>Default Reporting Period</span>
            <Select
              value={settings.reportingPeriod}
              onChange={(e) => update("reportingPeriod", e.target.value)}
            >
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 90 days</option>
              <option>This year</option>
            </Select>
          </label>
        </div>
      </div>

      <div className="config-card">
        <div className="config-card-heading">
          <div>
            <h3>System Preferences</h3>
            <p>Enable or disable general system features.</p>
          </div>
        </div>

        <div className="config-toggle-list">
          <div className="config-toggle-row">
            <div>
              <strong>Email Notifications</strong>
              <p>Allow the system to send email notifications.</p>
            </div>

            <button
              type="button"
              className={`config-switch ${
                settings.emailNotifications ? "enabled" : ""
              }`}
              onClick={() =>
                update("emailNotifications", !settings.emailNotifications)
              }
              aria-pressed={settings.emailNotifications}
              aria-label="Toggle email notifications"
            >
              <span />
            </button>
          </div>

          <div className="config-toggle-row">
            <div>
              <strong>Audit Logging</strong>
              <p>Maintain a record of system activity and configuration changes.</p>
            </div>

            <button
              type="button"
              className={`config-switch ${
                settings.auditLogging ? "enabled" : ""
              }`}
              onClick={() => update("auditLogging", !settings.auditLogging)}
              aria-pressed={settings.auditLogging}
              aria-label="Toggle audit logging"
            >
              <span />
            </button>
          </div>

          <div className="config-toggle-row">
            <div>
              <strong>Maintenance Mode</strong>
              <p>Mark the application as temporarily under maintenance.</p>
            </div>

            <button
              type="button"
              className={`config-switch ${
                settings.maintenanceMode ? "enabled" : ""
              }`}
              onClick={() =>
                update("maintenanceMode", !settings.maintenanceMode)
              }
              aria-pressed={settings.maintenanceMode}
              aria-label="Toggle maintenance mode"
            >
              <span />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GeneralSettings;