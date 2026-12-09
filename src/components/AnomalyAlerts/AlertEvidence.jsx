import { anomalyWarehouseName, anomalyCity, countFlags90Days, formatAlertUnits, formatSuspicion, statusLabel } from '../../utils/anomalyHelpers';

function DataPoint({ label, value, detail }) {
  return <div className="aa-evidence-cell"><span>{label}</span><strong>{value ?? 'Not provided'}</strong>{detail && <small>{detail}</small>}</div>;
}

export default function AlertEvidence({ alert }) {
  if (!alert) return <section className="aa-panel aa-empty">Select an alert to view its evidence.</section>;
  const e = alert.evidence || {};
  return (
    <section className="aa-panel">
      <div className="aa-panel-head"><div><span className="aa-eyebrow">INVESTIGATION WORKBENCH</span><h2>Signal Evidence</h2><p>Inputs for human review · computed from procurement requests</p></div><span className={`aa-badge ${alert.status}`}>{statusLabel(alert.status)}</span></div>
      <div className="aa-evidence-hero">
        <div className="aa-hero-top"><strong className="aa-id">{alert.id}</strong><span className="aa-hero-badges"><span className="aa-badge aa-pattern">{alert.subtype === 'persistent_excess' ? 'Persistent excess' : 'Short spike'}</span><span className={`aa-badge ${alert.severity}`}>{alert.severity.toUpperCase()} RISK</span></span></div>
        <div className="aa-hero-score"><strong>{formatSuspicion(alert.suspicionScore)}</strong><div><span>RISK SCORE / 0–1</span><small>Network ranking, not a probability of wrongdoing</small></div></div>
        <p>{alert.explanation}</p>
      </div>
      <div className="aa-evidence-grid">
        <DataPoint label="WAREHOUSE" value={`${alert.warehouseId} · ${anomalyCity(alert)}`} detail={anomalyWarehouseName(alert)} />
        <DataPoint label="MEDICINE" value={alert.medicine} detail={`Latest request: ${alert.alertDate}`} />
        <DataPoint label="RISK LEVEL" value={alert.severity === 'high' ? 'High' : 'Medium'} detail={e.percentile == null ? null : `Top ${Math.max(1, Math.ceil(100 - e.percentile))}% of series`} />
        <DataPoint label="DETECTOR" value={alert.modelVersion} detail="Risk preview until XGBoost scores are served" />
        <DataPoint label="LATEST REQUEST" value={e.orderedQuantity == null ? null : `${formatAlertUnits(e.orderedQuantity)} units`} detail={e.requestId ? `${e.requestId} · procurement, not allocation` : 'Procurement request'} />
        <DataPoint label="ALIGNED NEED" value={e.forecastDemand == null ? null : `${formatAlertUnits(e.forecastDemand)} units`} detail="Coverage days × 28-day demand − position" />
        <DataPoint label="COVERAGE DAYS" value={e.coverageDays == null ? null : `${e.coverageDays} days`} detail={e.period} />
        <DataPoint label="INVENTORY POSITION" value={e.inventoryPosition == null ? null : `${formatAlertUnits(e.inventoryPosition)} units`} detail="At the time of the request" />
        <DataPoint label="MEAN RATIO · LAST 4" value={e.orderRatio == null ? null : `${e.orderRatio.toFixed(2)}×`} detail="Requested ÷ aligned need" />
        <DataPoint label="LATEST RATIO" value={e.limitUsage == null ? null : `${e.limitUsage.toFixed(2)}×`} detail="Latest request ÷ aligned need" />
        <DataPoint label="ABOVE NEED · LAST 6" value={e.periodsAboveForecast == null ? null : `${e.periodsAboveForecast} of 6`} detail="More than 5% above need" />
        <DataPoint label="GAP VS NETWORK" value={e.peerGap == null ? null : `${e.peerGap > 0 ? '+' : ''}${e.peerGap.toFixed(2)}`} detail="Ratio minus median for this medicine" />
        <DataPoint label="EXCESS · LAST 4" value={e.estimatedExcessUnits == null ? null : `${formatAlertUnits(e.estimatedExcessUnits)} units`} detail="Not verified hoarded stock" />
        <DataPoint label="ALLOCATION FILL" value={e.allocationFillRate == null ? null : `${(e.allocationFillRate * 100).toFixed(0)}%`} detail="Allocated ÷ requested" />
        <DataPoint label="FLAGS / 90 DAYS" value={`${countFlags90Days(alert)} flags`} detail="Unconfirmed repeat observations" />
      </div>
      <div className="aa-notice"><strong>Unconfirmed signal:</strong> A score, one bulk request or repeated flags do not prove hoarding. Check declared bulk orders, demand shifts, stock-outs, incoming supply and other explanations.</div>
    </section>
  );
}