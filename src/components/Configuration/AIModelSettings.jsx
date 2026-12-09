function AIModelSettings({ models }) {
  return (
    <div className="config-section-content">
      <div className="config-section-heading">
        <div>
          <h2>AI Model Settings</h2>
          <p>View the AI models configured for NexusFlow operations.</p>
        </div>

        <span className="config-count-label">{models.length} Models</span>
      </div>

      <div className="config-model-grid">
        {models.map((model, index) => (
          <div className="config-card config-model-card" key={model.id}>
            <div className="config-model-top">
              <div className={`config-model-icon model-${index + 1}`}>
                {index === 0 ? "◒" : index === 1 ? "⌘" : "◎"}
              </div>

              <span className="config-status config-status-active">
                {model.status}
              </span>
            </div>

            <div className="config-model-type">{model.type}</div>
            <h3>{model.name}</h3>
            <p>{model.description}</p>

            <div className="config-model-metrics">
              <div>
                <span>Version</span>
                <strong>{model.version}</strong>
              </div>

              <div>
                <span>Reported Accuracy</span>
                <strong>{model.accuracy}</strong>
              </div>
            </div>

            <div className="config-model-footer">
              <span className="config-model-indicator" />
              <span>Registered model</span>
            </div>
          </div>
        ))}
      </div>

      <div className="config-notice">
        <span className="config-notice-icon">ⓘ</span>
        <div>
          <strong>Model connection status</strong>
          <p>
            Model versions and evaluation status are maintained by the project team
            configuration data. The dashboard is not currently connected to
            live AI model endpoints.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AIModelSettings;