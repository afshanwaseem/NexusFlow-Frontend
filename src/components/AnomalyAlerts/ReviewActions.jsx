import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ClipboardCheck } from 'lucide-react';
import { ACTIONS, can } from '../../config/roles';
import { statusLabel } from '../../utils/anomalyHelpers';

const choices = [
  { action: 'INVESTIGATE', text: 'Investigate', style: 'primary' },
  { action: 'LEGITIMATE', text: 'Mark Legitimate', style: 'success' },
  { action: 'DISMISS', text: 'Dismiss', style: 'danger' },
];

export default function ReviewActions({ alert, role, onReview }) {
  const [action, setAction] = useState(null);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const authorised = can(role, ACTIONS.ALERT_REVIEW);
  const editable = !!alert && ['open', 'investigating'].includes(alert.status);
  useEffect(() => { setAction(null); setComment(''); setError(''); }, [alert?.id]);
  useEffect(() => { if (action) document.getElementById('aa-review-note')?.focus(); }, [action]);
  if (!alert) return null;
  const submit = e => {
    e.preventDefault();
    if (comment.trim().length < 8) { setError('Please enter a review note of at least 8 characters.'); return; }
    const result = onReview(alert, action, comment.trim());
    if (result === true) { setAction(null); setComment(''); setError(''); }
    else if (typeof result === 'string') setError(result);
  };
  return (
    <section className="aa-panel">
      <div className="aa-panel-head"><div><span className="aa-eyebrow">HUMAN-IN-THE-LOOP</span><h2>Reviewer Actions</h2><p>Record an evidence-based assessment</p></div><span className={`aa-badge ${alert.status}`}>{statusLabel(alert.status)}</span></div>
      {!authorised && <div className="aa-notice warning">Read-only access. Only an <strong>Assigned Manufacturer Reviewer</strong> can record review outcomes.</div>}
      {authorised && !editable && <div className="aa-notice">This case already has a recorded review outcome. Recorded outcomes cannot be changed or deleted.</div>}
      <div className="aa-review-buttons">
        {choices.map(c => <button key={c.action} type="button" className={`aa-button ${c.style}`} disabled={!authorised || !editable || (c.action === 'INVESTIGATE' && alert.status === 'investigating')} onClick={() => { setAction(c.action); setError(''); setComment(''); }}>{c.text}</button>)}
      </div>
      <div className="aa-checklist">
        <span><ClipboardCheck size={15} /> Before deciding, check</span>
        <ul>
          <li>Was the request a declared bulk order (29-day coverage)?</li>
          <li>Has local demand changed in the last 4 weeks?</li>
          <li>Were there recent stock-outs or late inbound shipments?</li>
          <li>Do nearby warehouses show the same pattern?</li>
        </ul>
      </div>
      <small className="aa-fineprint">A review outcome records an assessment only. No punitive or inventory action is taken.</small>
      {action && createPortal(<div className="aa-portal"><div className="aa-modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setAction(null); }}>
        <div className="aa-modal" role="dialog" aria-modal="true" aria-labelledby="aa-modal-title">
          <div className="aa-modal-head"><div><span className="aa-eyebrow">REVIEW DECISION · {alert.id}</span><h2 id="aa-modal-title">{choices.find(c => c.action === action)?.text}</h2></div><button type="button" className="aa-icon-button" aria-label="Close" onClick={() => setAction(null)}>×</button></div>
          <p>Document the evidence checked and the rationale. This saves the status, reviewer and timestamp to the review history.</p>
          <form onSubmit={submit}><label htmlFor="aa-review-note">Reviewer comment (required)</label><textarea id="aa-review-note" value={comment} onChange={e => setComment(e.target.value)} rows={4} placeholder="Evidence reviewed, outstanding questions, or reason for this assessment..." />{error && <p className="aa-error" role="alert">{error}</p>}<div className="aa-modal-actions"><button className="aa-button" type="button" onClick={() => setAction(null)}>Cancel</button><button className="aa-button primary" type="submit">Save review</button></div></form>
        </div>
      </div></div>, document.body)}
    </section>
  );
}