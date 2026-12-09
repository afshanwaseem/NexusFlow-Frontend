import { useState } from 'react';

const WIDTH = 540, HEIGHT = 190, PAD_L = 42, PAD_R = 16, PAD_T = 16, PAD_B = 30;

export default function OrderTrendChart({ alert }) {
  const [hover, setHover] = useState(null);
  if (!alert) return null;
  const points = alert.trendIndex || [];
  const max = Math.max(100, ...points, alert.baselineIndex || 0) * 1.07;
  const x = i => PAD_L + i * (WIDTH - PAD_L - PAD_R) / Math.max(1, points.length - 1);
  const y = value => PAD_T + (HEIGHT - PAD_T - PAD_B) * (1 - value / max);
  const path = points.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ');
  const baselineY = y(alert.baselineIndex || 0);
  return (
    <section className="aa-panel">
      <div className="aa-panel-head"><div><span className="aa-eyebrow">PATTERN ANALYSIS</span><h2>Request vs Aligned Need</h2><p>Last 7 requests · 100 = exactly the aligned need</p></div><span className="aa-tag">{alert.id}</span></div>
      <div className="aa-trend-stage">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="Last seven requests as a percentage of aligned need">
          {Array.from({ length: 5 }, (_, i) => {
            const v = max * i / 4;
            return <g key={i}><line x1={PAD_L} x2={WIDTH - PAD_R} y1={y(v)} y2={y(v)} className="aa-chart-grid" /><text x={PAD_L - 8} y={y(v) + 3} className="aa-chart-label" textAnchor="end">{Math.round(v)}</text></g>;
          })}
          <line x1={PAD_L} x2={WIDTH - PAD_R} y1={baselineY} y2={baselineY} className="aa-baseline" />
          <path d={path} className="aa-trend-glow" />
          <path d={path} className="aa-trend-line" />
          {points.map((v, i) => <g key={i}><circle cx={x(i)} cy={y(v)} r={hover === i ? 6 : 3.5} fill="#22D3EE" /><text x={x(i)} y={HEIGHT - 8} className="aa-chart-label" textAnchor="middle">R{i + 1}</text></g>)}
          {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={PAD_T} y2={HEIGHT - PAD_B} className="aa-hover-guide" />}
          {points.map((v, i) => <rect key={`hit-${i}`} x={x(i) - (WIDTH - PAD_L - PAD_R) / Math.max(1, points.length - 1) / 2} y={PAD_T} width={(WIDTH - PAD_L - PAD_R) / Math.max(1, points.length - 1)} height={HEIGHT - PAD_T - PAD_B} fill="transparent" onPointerEnter={() => setHover(i)} onPointerMove={() => setHover(i)} onPointerLeave={() => setHover(null)} />)}
        </svg>
        {hover !== null && <div className="aa-trend-tip">Request {hover + 1}: {points[hover]}% of aligned need</div>}
      </div>
      <div className="aa-chart-legend"><span><i className="aa-dot blue" /> Requested as % of need</span><span><i className="aa-dot warning" /> 100% = aligned need</span></div>
      <div className="aa-trend-stats">
        <div><span>Average</span><strong>{points.length ? Math.round(points.reduce((a, b) => a + b, 0) / points.length) : 0}%</strong></div>
        <div><span>Highest</span><strong>{points.length ? Math.max(...points) : 0}%</strong></div>
        <div><span>Above need</span><strong>{points.filter(v => v > 105).length} of {points.length}</strong></div>
      </div>
      <small className="aa-fineprint">Requests are fortnightly with 22-day coverage (29 days for declared bulk orders), so each one is compared with its own aligned need, not with a weekly forecast.</small>
    </section>
  );
}