import { getRepeatedAlerts, countFlags90Days, anomalyCity, formatSuspicion } from '../../utils/anomalyHelpers';

export default function RepeatedAlerts({ alerts, onSelect }) {
  const repeated = getRepeatedAlerts(alerts);
  return (
    <section className="aa-panel">
      <div className="aa-panel-head"><div><span className="aa-eyebrow">90-DAY HISTORY</span><h2>Repeated Alerts</h2><p>Multiple flag dates for a warehouse–medicine pair</p></div><span className="aa-tag">{repeated.length} REPEATED</span></div>
      {repeated.length ? <div className="aa-repeated-list">{repeated.map(a => <button type="button" key={a.id} className="aa-repeated-item" onClick={() => onSelect(a.id)}><span><strong>{a.warehouseId} · {a.medicine}</strong><small>{anomalyCity(a)} · {a.flagDates.join(' · ')}</small></span><span className="aa-repeated-count">{countFlags90Days(a)} flags</span><span className="aa-repeated-score">{formatSuspicion(a.suspicionScore)}</span></button>)}</div> : <div className="aa-empty">No repeated flags within the last 90 days.</div>}
      <div className="aa-notice">Flag counts are unconfirmed model observations, not confirmed offences or instances of wrongdoing.</div>
    </section>
  );
}