import { useEffect, useMemo, useState } from 'react';
import { ANOMALY_STORAGE_KEY, DEMO_ALERTS } from '../../data/anomalyData';
import { ACTIONS, can } from '../../config/roles';
import { useAuth } from '../../context/AuthContext';
import { filterAnomalies, makeReviewRecord } from '../../utils/anomalyHelpers';
import AlertKPIs from '../../components/AnomalyAlerts/AlertKPIs';
import NetworkRiskMap from '../../components/AnomalyAlerts/NetworkRiskMap';
import AlertFilters from '../../components/AnomalyAlerts/AlertFilters';
import AlertQueue from '../../components/AnomalyAlerts/AlertQueue';
import AlertEvidence from '../../components/AnomalyAlerts/AlertEvidence';
import OrderTrendChart from '../../components/AnomalyAlerts/OrderTrendChart';
import ReviewActions from '../../components/AnomalyAlerts/ReviewActions';
import RepeatedAlerts from '../../components/AnomalyAlerts/RepeatedAlerts';
import ReviewHistory from '../../components/AnomalyAlerts/ReviewHistory';
import PageHeader from '../../components/layout/PageHeader';
import './AnomalyAlerts.css';

const EMPTY_FILTERS = { search: '', city: 'all', medicine: 'all', severity: 'all', status: 'all' };

function loadDemoReviews() {
  try {
    const value = JSON.parse(localStorage.getItem(ANOMALY_STORAGE_KEY) || 'null');
    if (value && value.reviews && typeof value.reviews === 'object' && !Array.isArray(value.reviews) && Array.isArray(value.history)) {
      return { reviews: value.reviews, history: value.history };
    }
  } catch { /* Browser storage blocked or invalid. */ }
  return { reviews: {}, history: [] };
}

/** Screen 4: SRS FR-16/FR-21/UC-3. Prototype only, no backend connection. */
export default function AnomalyAlertsPage() {
  const { role, user } = useAuth();
  const [saved, setSaved] = useState(loadDemoReviews);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [selectedId, setSelectedId] = useState(DEMO_ALERTS[0].id);
  const [message, setMessage] = useState('');

  const alerts = useMemo(() => DEMO_ALERTS.map(a => ({ ...a, ...(saved.reviews[a.id] || {}) })), [saved.reviews]);
  const filtered = useMemo(() => filterAnomalies(alerts, filters), [alerts, filters]);
  const selected = filtered.find(a => a.id === selectedId) || filtered[0] || null;

  useEffect(() => {
    if (!message) return;
    const timeout = setTimeout(() => setMessage(''), 3800);
    return () => clearTimeout(timeout);
  }, [message]);

  function chooseFromRepeated(id) {
    setFilters(EMPTY_FILTERS);
    setSelectedId(id);
    document.getElementById('aa-investigation')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function reviewAlert(alert, action, note) {
    // This guard is for the demo UI; the API MUST independently enforce FR-24.
    if (!can(role, ACTIONS.ALERT_REVIEW)) return 'Your role is not authorised to review alerts.';
    try {
      const record = makeReviewRecord(alert, action, note, user ? `${user.name} (${user.email})` : undefined);
      const next = {
        reviews: {
          ...saved.reviews,
          [alert.id]: { status: record.status, reviewedBy: record.reviewedBy, reviewedAt: record.reviewedAt, reviewerComment: record.reviewerComment },
        },
        history: [record, ...saved.history],
      };
      // Store first, then update the UI. On failure the previous state is retained (UC-3).
      localStorage.setItem(ANOMALY_STORAGE_KEY, JSON.stringify(next));
      setSaved(next);
      setMessage(`${alert.id}: ${record.status} recorded locally. This is not an operational finding.`);
      return true;
    } catch (error) {
      const text = error?.message || 'Unable to save the review.';
      setMessage(text);
      return text;
    }
  }

  return (
    <div className="aa-page">
      <PageHeader
        eyebrow="Compliance · Hoarding risk"
        title="Potential"
        accent="Hoarding Alerts"
        description="Warehouse-medicine series whose recent procurement requests run above their aligned need. Review evidence and record a human assessment; a risk score is never proof."
        badges={["XGBoost detector · risk levels"]}
      />
      <AlertKPIs alerts={alerts} />
      <AlertFilters filters={filters} onChange={setFilters} count={filtered.length} onReset={() => setFilters(EMPTY_FILTERS)} />
      <div className="nf-row nf-row-2-1">
        <NetworkRiskMap alerts={alerts} selectedCity={filters.city} onCityChange={city => setFilters(prev => ({ ...prev, city }))} />
        <AlertQueue alerts={filtered} selectedId={selected?.id} onSelect={setSelectedId} />
      </div>
      <div className="nf-row nf-row-2-1" id="aa-investigation">
        <AlertEvidence alert={selected} />
        <div className="nf-stack">
          <OrderTrendChart alert={selected} />
          <ReviewActions key={selected?.id || 'empty'} alert={selected} role={role} onReview={reviewAlert} />
        </div>
      </div>
      <div className="nf-row nf-row-2">
        <RepeatedAlerts alerts={alerts} onSelect={chooseFromRepeated} />
        <ReviewHistory entries={saved.history} selectedId={selected?.id} />
      </div>
      {message && <div className="aa-toast" role="status">{message}<button type="button" aria-label="Dismiss message" onClick={() => setMessage('')}>×</button></div>}
    </div>
  );
}