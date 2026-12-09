import { CircleCheck, Radar, ScanSearch, ShieldAlert } from 'lucide-react';
import { KpiCard, KpiGrid } from '../common/KpiCard';
import { getAlertKPIs } from '../../utils/anomalyHelpers';

export default function AlertKPIs({ alerts }) {
  const s = getAlertKPIs(alerts);
  return (
    <KpiGrid label="Alert overview">
      <KpiCard label="Active signals" value={s.active} hint="Open or under investigation" icon={Radar} tone="blue" />
      <KpiCard label="High risk" value={s.high} hint="Top 5% of series, still open" icon={ShieldAlert} tone="pink" />
      <KpiCard label="Investigating" value={s.investigating} hint="Human assessment in progress" icon={ScanSearch} tone="cyan" />
      <KpiCard label="Reviewed" value={s.reviewed} hint="Legitimate or dismissed" icon={CircleCheck} tone="green" />
    </KpiGrid>
  );
}
