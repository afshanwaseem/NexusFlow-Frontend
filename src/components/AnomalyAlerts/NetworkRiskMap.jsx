import NetworkMap from '../Overview/NetworkMap';
import { initialOverviewData } from '../../data/overviewData';
import { anomalyCity } from '../../utils/anomalyHelpers';

const ACTIVE = ['open', 'investigating'];

/* Same map as the overview, coloured by open hoarding alerts per city. */
export default function NetworkRiskMap({ alerts, selectedCity, onCityChange }) {
  const active = alerts.filter(a => ACTIVE.includes(a.status));
  const forCity = name => active.filter(a => anomalyCity(a) === name);

  return (
    <NetworkMap
      compact
      title="Alert Risk Network"
      subtitle={`${active.length} active alerts across ${new Set(active.map(anomalyCity)).size} cities · click a city to filter`}
      cities={initialOverviewData.cities}
      links={initialOverviewData.routes}
      flows={[]}
      warehouses={initialOverviewData.warehouses}
      selectedCity={selectedCity === 'all' ? null : selectedCity}
      onSelect={name => onCityChange(selectedCity === name ? 'all' : name)}
      cityBadge={city => forCity(city.name).length}
      cityTone={city => {
        const list = forCity(city.name);
        if (list.some(a => a.severity === 'high')) return 'alert';
        if (list.length) return 'risk';
        return 'muted';
      }}
      legend={
        <div className="nm-legend">
          <span><i className="alert" /> High-risk alert</span>
          <span><i className="risk" /> Medium-risk alert</span>
          <span><i className="muted" /> No active alert</span>
        </div>
      }
    />
  );
}
