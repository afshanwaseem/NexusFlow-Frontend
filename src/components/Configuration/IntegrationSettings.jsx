function IntegrationSettings({ integrations }) {
  const getIntegrationIcon = (type) => {
    switch (type) {
      case "Database":
        return "▤";
      case "API":
        return "{ }";
      case "Notifications":
        return "◉";
      case "AI Service":
        return "✧";
      default:
        return "⌘";
    }
  };

  return (
    <div className="config-section-content">
      <div className="config-section-heading">
        <div>
          <h2>Integrations</h2>
          <p>Review external services and system integration settings.</p>
        </div>

        <span className="config-count-label">
          {integrations.length} Services
        </span>
      </div>

      <div className="config-integration-grid">
        {integrations.map((integration) => (
          <div className="config-card config-integration-card" key={integration.id}>
            <div className="config-integration-top">
              <div className="config-integration-icon">
                {getIntegrationIcon(integration.type)}
              </div>

              <span className="config-status config-status-demo">
                {integration.status}
              </span>
            </div>

            <span className="config-integration-type">
              {integration.type}
            </span>

            <h3>{integration.name}</h3>
            <p>{integration.description}</p>

            <div className="config-integration-footer">
              <span className="config-component-dot blue" />
              <span>Not connected to a live service</span>
            </div>
          </div>
        ))}
      </div>

      <div className="config-card">
        <div className="config-card-heading">
          <div>
            <h3>Integration Information</h3>
            <p>Services planned for the NexusFlow system.</p>
          </div>
        </div>

        <div className="config-info-list">
          <div>
            <span>Database</span>
            <strong>Inventory & Warehouse Data</strong>
          </div>

          <div>
            <span>REST API</span>
            <strong>External Data Exchange</strong>
          </div>

          <div>
            <span>Notification Service</span>
            <strong>Operational Notifications</strong>
          </div>

          <div>
            <span>AI Model Service</span>
            <strong>Forecasting & Detection</strong>
          </div>
        </div>
      </div>

      <div className="config-notice">
        <span className="config-notice-icon">ⓘ</span>
        <div>
          <strong>Integration setup</strong>
          <p>
            These are planned integration points. API credentials, database
            connections, and live service health checks have not been
            configured once the NexusFlow API is deployed.
          </p>
        </div>
      </div>
    </div>
  );
}

export default IntegrationSettings;