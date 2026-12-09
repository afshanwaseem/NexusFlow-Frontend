import { useState } from "react";

export default function PerformanceChart({ data }) {
  const [hovered, setHovered] = useState(null);
  const points = (key) => data.map((item, index) => {
    const x = 60 + index * 110;
    const y = 190 - (item[key] - 50) * 3.6;
    return `${x},${y}`;
  }).join(" ");

  return (
    <article className="rh-card">
      <div className="rh-card-head">
        <div><h3>Supply chain performance</h3><p>Request fill rate and transfer pass rate by month</p></div>
        <span className="rh-pill rh-pill-blue">6 MONTHS</span>
      </div>
      <div className="rh-card-body">
        <div className="rh-legend">
          <span><i className="rh-swatch rh-swatch-blue" /> Request fill rate</span>
          <span><i className="rh-swatch rh-swatch-cyan" /> Transfers passing safety checks</span>
        </div>
        <div className="rh-chart-wrap">
          <svg viewBox="0 0 660 225" role="img" aria-label="Line chart of request fill rate and transfer pass rate">
            {[50, 62.5, 75, 87.5, 100].map((v) => <line key={v} x1="40" x2="640" y1={190 - (v - 50) * 3.6} y2={190 - (v - 50) * 3.6} className="rh-gridline" />)}
            {[50, 62.5, 75, 87.5, 100].map((v) => <text key={v} x="4" y={194 - (v - 50) * 3.6} className="rh-axis">{Math.round(v)}%</text>)}
            <polyline points={points("service")} className="rh-line-blue" />
            <polyline points={points("accuracy")} className="rh-line-cyan" />
            {data.map((item, index) => {
              const x = 60 + index * 110;
              const y = 190 - (item.service - 50) * 3.6;
              return <g key={item.week} onMouseEnter={() => setHovered(index)} onMouseLeave={() => setHovered(null)}>
                <circle cx={x} cy={y} r={hovered === index ? 7 : 4.5} className="rh-point" />
                <rect x={x - 45} y="0" width="90" height="210" fill="transparent" />
                <text x={x} y="216" textAnchor="middle" className="rh-axis">{item.week}</text>
              </g>;
            })}
          </svg>
          {hovered !== null && (
            <div className="rh-chart-tooltip">
              <strong>{data[hovered].week}</strong>
              <span>Request fill rate: {data[hovered].service}%</span>
              <span>Transfer pass rate: {data[hovered].accuracy}%</span>
              <span>{data[hovered].transfers.toLocaleString("en-US")} transfers · {data[hovered].units.toLocaleString("en-US")} units</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
