import { REGION_SHORT } from "../../data/overviewData";

export default function WarehousePerformance({ warehouses }) {
  return (
    <article className="rh-card">
      <div className="rh-card-head">
        <div><h3>Coverage by region</h3><p>Reported stock ÷ 28-day demand rate · all medicines</p></div>
        <span className="rh-pill rh-pill-blue">{warehouses.length} REGIONS</span>
      </div>
      <div className="rh-bar-list">
        {warehouses.map((warehouse) => (
          <div className="rh-bar-row" key={warehouse.city}>
            <span title={warehouse.city}>{REGION_SHORT[warehouse.city] || warehouse.city} <small>· {warehouse.warehouses} wh</small></span>
            <div className="rh-bar-track"><div className="rh-bar-fill" style={{ width: `${warehouse.percent}%` }} /></div>
            <b>{warehouse.coverage.toFixed(1)}d</b>
          </div>
        ))}
      </div>
    </article>
  );
}
