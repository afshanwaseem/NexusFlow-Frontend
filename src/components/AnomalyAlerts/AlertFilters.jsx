import { MEDICINES } from '../../data/overviewData';
import { CITIES } from '../../utils/anomalyHelpers';
import Select from "../common/Select";

export default function AlertFilters({ filters, onChange, onReset, count }) {
  const set = (key, value) => onChange({ ...filters, [key]: value });
  return (
    <section className="aa-panel aa-filters" aria-label="Alert filters">
      <label className="aa-search"><span>SEARCH ALERTS</span><input type="search" value={filters.search} placeholder="ID, city, warehouse, medicine..." onChange={e => set('search', e.target.value)} /></label>
      <label><span>REGION</span><Select value={filters.city} onChange={e => set('city', e.target.value)}><option value="all">All regions</option>{filters.city !== 'all' && !CITIES.includes(filters.city) && <option value={filters.city}>City: {filters.city}</option>}{CITIES.map(c => <option key={c} value={c}>{c}</option>)}</Select></label>
      <label><span>MEDICINE</span><Select value={filters.medicine} onChange={e => set('medicine', e.target.value)}><option value="all">All medicines</option>{MEDICINES.map(m => <option key={m} value={m}>{m}</option>)}</Select></label>
      <label><span>RISK LEVEL</span><Select value={filters.severity} onChange={e => set('severity', e.target.value)}><option value="all">All risk levels</option><option value="high">High</option><option value="medium">Medium</option></Select></label>
      <label><span>REVIEW STATUS</span><Select value={filters.status} onChange={e => set('status', e.target.value)}><option value="all">All statuses</option><option value="open">Open</option><option value="investigating">Investigating</option><option value="legitimate">Marked Legitimate</option><option value="dismissed">Dismissed</option></Select></label>
      <button type="button" className="nf-btn aa-reset" onClick={onReset}>Reset filters</button>
      <div className="aa-filter-count" role="status">{count} matching alerts</div>
    </section>
  );
}