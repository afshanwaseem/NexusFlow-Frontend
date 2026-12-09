function ConfigurationOverview({ configuration, onSelect }) {
  const stats = [
    {
      label: "Active Warehouses",
      value: configuration.warehouses.length,
      detail: "Across 49 cities",
      icon: "⌂",
      color: "blue",
      section: "warehouses",
    },
    {
      label: "AI Models",
      value: configuration.models.length,
      detail: "Configured models",
      icon: "✧",
      color: "purple",
      section: "models",
    },
    {
      label: "Alert Rules",
      value: Object.keys(configuration.alerts).filter(
        (key) => typeof configuration.alerts[key] === "boolean"
      ).length,
      detail: "Notification controls",
      icon: "◉",
      color: "orange",
      section: "alerts",
    },
    {
      label: "Integrations",
      value: configuration.integrations.length,
      detail: "Configured services",
      icon: "⌘",
      color: "cyan",
      section: "integrations",
    },
  ];

  return (
    <div className="config-section-content">
      <div className="config-section-heading">
        <div>
          <h2>System Overview</h2>
          <p>Quick summary of your NexusFlow configuration.</p>
        </div>

        <span className="config-demo-label">SYSTEM SUMMARY</span>
      </div>

      <div className="config-stats-grid">
        {stats.map((stat) => (
          <button
            key={stat.label}
            className="config-stat-card"
            onClick={() => onSelect(stat.section)}
          >
            <div className="config-stat-top">
              <span className={`config-stat-icon ${stat.color}`}>
                {stat.icon}
              </span>
              <span className="config-stat-arrow">↗</span>
            </div>

            <div className="config-stat-value">{stat.value}</div>
            <div className="config-stat-label">{stat.label}</div>
            <div className="config-stat-detail">{stat.detail}</div>
          </button>
        ))}
      </div>

      <div className="config-overview-grid">
        <div className="config-card">
          <div className="config-card-heading">
            <div>
              <h3>System Information</h3>
              <p>Current application preferences</p>
            </div>
            <button
              className="config-text-button"
              onClick={() => onSelect("general")}
            >
              Manage →
            </button>
          </div>

          <div className="config-info-list">
            <div>
              <span>System Name</span>
              <strong>{configuration.general.systemName}</strong>
            </div>

            <div>
              <span>Organization</span>
              <strong>{configuration.general.organization}</strong>
            </div>

            <div>
              <span>Timezone</span>
              <strong>{configuration.general.timezone}</strong>
            </div>

            <div>
              <span>Refresh Interval</span>
              <strong>{configuration.general.refreshInterval} minutes</strong>
            </div>
          </div>
        </div>

        <div className="config-card">
          <div className="config-card-heading">
            <div>
              <h3>System Components</h3>
              <p>Configuration status</p>
            </div>
          </div>

          <div className="config-component-list">
            <div>
              <span className="config-component-dot green" />
              <span>Warehouse Management</span>
              <strong>Configured</strong>
            </div>

            <div>
              <span className="config-component-dot green" />
              <span>AI Model Settings</span>
              <strong>Configured</strong>
            </div>

            <div>
              <span className="config-component-dot green" />
              <span>Alert Configuration</span>
              <strong>Configured</strong>
            </div>

            <div>
              <span className="config-component-dot blue" />
              <span>External Integrations</span>
              <strong>Local configuration</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="config-notice">
        <span className="config-notice-icon">ⓘ</span>
        <div>
          <strong>Configuration storage</strong>
          <p>
            These settings are stored locally until the configuration API is connected.
            They move to the server once the configuration API is connected.
          </p>
        </div>
      </div>
    </div>
  );
}

export default ConfigurationOverview;