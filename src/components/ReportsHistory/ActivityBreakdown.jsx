export default function ActivityBreakdown({ items }) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  let running = 0;
  const gradient = items.map((item) => {
    const start = running;
    running += (100 * item.value) / Math.max(1, total);
    return `${item.color} ${start}% ${running}%`;
  }).join(", ");

  return (
    <article className="rh-card">
      <div className="rh-card-head">
        <div><h3>Operational activity</h3><p>Recorded events in the latest month</p></div>
        <span className="rh-pill rh-pill-violet">AUG 2026</span>
      </div>
      <div className="rh-donut-area">
        <div className="rh-donut" style={{ background: `conic-gradient(${gradient})` }}>
          <div className="rh-donut-center"><b>{total}</b><small>EVENTS</small></div>
        </div>
        <div className="rh-donut-legend">
          {items.map((item) => <div key={item.label}>
            <i style={{ background: item.color }} />
            <span>{item.label}</span><b>{item.value.toLocaleString("en-US")}</b>
          </div>)}
        </div>
      </div>
    </article>
  );
}
