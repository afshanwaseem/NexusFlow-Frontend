export default function RecentActivity({ activities }) {
  return (
    <article className="rh-card">
      <div className="rh-card-head">
        <div><h3>Recent system activity</h3><p>Latest recorded operational events</p></div>
        <span className="rh-pill rh-pill-green">UPDATED</span>
      </div>
      <div className="rh-activity-list">
        {activities.map((item) => (
          <div className="rh-activity-item" key={item.title}>
            <span className="rh-activity-icon">{item.icon}</span>
            <div><b>{item.title}</b><p>{item.detail}</p></div>
            <time>{item.time}</time>
          </div>
        ))}
      </div>
    </article>
  );
}
