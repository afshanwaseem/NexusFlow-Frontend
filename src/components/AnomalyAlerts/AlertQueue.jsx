import { anomalyCity, formatSuspicion, statusLabel, countFlags90Days } from '../../utils/anomalyHelpers';

export default function AlertQueue({ alerts, selectedId, onSelect }) {
  return (
    <section className="aa-panel">
      <div className="aa-panel-head"><div><span className="aa-eyebrow">TRIAGE WORKBENCH</span><h2>Ranked Alert Queue</h2><p>Sorted by risk score · not a probability</p></div><span className="aa-tag">{alerts.length} SIGNALS</span></div>
      {alerts.length ? (
        <div className="aa-alert-list">
          {alerts.map(a => (
            <button type="button" key={a.id} className={`aa-alert-item ${selectedId === a.id ? 'active' : ''}`} onClick={() => onSelect(a.id)} aria-pressed={selectedId === a.id}>
              <div className="aa-alert-top"><strong className="aa-id">{a.id}</strong><span className={`aa-badge ${a.severity}`}>{a.severity} risk</span><span className={`aa-badge ${a.status}`}>{statusLabel(a.status)}</span></div>
              <h3>{a.medicine} · {anomalyCity(a)}</h3>
              <p>{a.description}</p>
              <div className="aa-alert-bottom"><span>{a.warehouseId} · {a.alertDate}</span><span className="aa-score">Score {formatSuspicion(a.suspicionScore)}</span></div>
              {countFlags90Days(a) > 1 && <small className="aa-repeat-indicator">↻ {countFlags90Days(a)} flags in 90 days</small>}
            </button>
          ))}
        </div>
      ) : <div className="aa-empty">No matching alerts. Try changing your filters.</div>}
    </section>
  );
}