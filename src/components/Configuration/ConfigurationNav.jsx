import { configurationSections } from "../../data/configurationData";

function ConfigurationNav({ activeSection, onSelect }) {
  return (
    <aside className="config-nav">
      <div className="config-nav-heading">SETTINGS</div>

      {configurationSections.map((section) => (
        <button
          key={section.id}
          className={`config-nav-item ${
            activeSection === section.id ? "active" : ""
          }`}
          onClick={() => onSelect(section.id)}
        >
          <span className="config-nav-indicator" />

          <span className="config-nav-text">
            <strong>{section.label}</strong>
            <small>{section.description}</small>
          </span>

          <span className="config-nav-arrow">›</span>
        </button>
      ))}
    </aside>
  );
}

export default ConfigurationNav;