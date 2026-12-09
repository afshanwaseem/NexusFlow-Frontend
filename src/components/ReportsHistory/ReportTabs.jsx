export default function ReportTabs({ tabs, activeTab, onChange }) {
  return (
    <nav className="rh-tabs" aria-label="Report categories">
      {tabs.map((tab) => (
        <button
          type="button"
          key={tab.id}
          className={`rh-tab ${activeTab === tab.id ? "active" : ""}`}
          aria-pressed={activeTab === tab.id}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
