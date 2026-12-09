/**
 * Screen 4 alerts, built from the seed42 v2 dataset (operational tables only).
 *
 * Each alert is a warehouse-medicine series whose last 4 procurement requests ran
 * above their aligned need (coverage_days × 28-day reported demand rate − inventory
 * position). The score is the series' percentile in the network, shown as risk
 * levels (High / Medium). It is a preview until the XGBoost detector's scores are
 * served by the API (GET /anomalies). It is not a probability or proof of hoarding.
 */
import NETWORK from './network.generated';

export const ANOMALY_STORAGE_KEY = 'nexusflow-s4-reviews-v2';
export const ANOMALY_SNAPSHOT = NETWORK.snapshot;
export const REVIEW_ACTIONS = {
  INVESTIGATE: 'investigating',
  LEGITIMATE: 'legitimate',
  DISMISS: 'dismissed',
};
export const REVIEW_ROLE = 'Assigned Manufacturer Reviewer';
export const REVIEW_STATES = ['open', 'investigating', 'legitimate', 'dismissed'];

export const DEMO_ALERTS = NETWORK.alerts;
