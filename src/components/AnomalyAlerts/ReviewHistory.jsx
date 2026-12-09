import { useState } from 'react';
import { exportDemoReviewLog, statusLabel } from '../../utils/anomalyHelpers';

export default function ReviewHistory({ entries, selectedId }) {
  const [onlySelected, setOnlySelected] = useState(false);
  const shown = onlySelected ? entries.filter(r => r.alertId === selectedId) : entries;
  return (
    <section className="aa-panel">
      <div className="aa-panel-head"><div><span className="aa-eyebrow">REVIEW RECORDS</span><h2>Review History</h2><p>Append-only record of reviewer decisions</p></div><div className="aa-head-tools"><button type="button" className={`aa-button small ${onlySelected ? 'active' : ''}`} onClick={() => setOnlySelected(v => !v)}>{onlySelected ? 'Showing selected alert' : 'Show selected only'}</button><button type="button" className="aa-button small" onClick={() => exportDemoReviewLog(entries)}>↓ Export JSON</button></div></div>
      {shown.length ? <div className="aa-history-list">{shown.map(entry => <article key={entry.id} className="aa-history-item"><span className={`aa-history-icon ${entry.status}`}>{entry.status === 'legitimate' ? '✓' : entry.status === 'dismissed' ? '×' : '⌕'}</span><div><div className="aa-history-head"><strong>{entry.alertId}</strong><span className={`aa-badge ${entry.status}`}>{statusLabel(entry.status)}</span></div><p>{entry.reviewerComment}</p><small>{entry.reviewedBy} · {new Date(entry.reviewedAt).toLocaleString()}</small></div></article>)}</div> : <div className="aa-empty">No review outcomes have been recorded{onlySelected ? ' for this alert' : ''} yet.</div>}
    </section>
  );
}