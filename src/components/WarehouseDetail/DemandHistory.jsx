
import {
  generateHistory,
  formatUnits,
} from "../../utils/forecastHelpers";

export default function DemandHistory({
  warehouse,
  medicine,
  warehouses,
  network,
}) {
  const series = generateHistory({
    warehouse,
    medicine,
    warehouses,
    network,
  });

  const maximum = Math.max(1, ...series) * 1.15;
  const minimum = Math.min(...series) * 0.85;

  const x = i =>
    10 + (i / (series.length - 1)) * 340;

  const y = value =>
    104 -
    (value - minimum) /
      Math.max(1, maximum - minimum) * 86;

  const line = series
    .map(
      (value, i) =>
        `${i ? "L" : "M"}${x(i)} ${y(value)}`
    )
    .join(" ");

  const total = series.reduce(
    (a, b) => a + b,
    0
  );

  return (
    <section className="wd-glass wd-panel">
      <div className="wd-panel-head">
        <div>
          <h2>26-Week Demand History</h2>
          <p>Weekly reported customer demand</p>
        </div>

        <span className="wd-caption-pill">
          {medicine.toUpperCase()}
        </span>
      </div>

      <svg
        className="wd-history-svg"
        viewBox="0 0 360 120"
        role="img"
        aria-label="Reported weekly demand over the last 26 weeks"
      >
        <defs>
          <linearGradient
            id="wd-history-grad"
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop
              offset="0"
              stopColor="#22D3EE"
              stopOpacity=".25"
            />
            <stop
              offset="1"
              stopColor="#22D3EE"
              stopOpacity="0"
            />
          </linearGradient>
        </defs>

        <line
          x1="10"
          y1="105"
          x2="350"
          y2="105"
          stroke="var(--surface-border)"
          strokeDasharray="5 6"
        />

        <path
          d={`${line} L350 110 L10 110Z`}
          fill="url(#wd-history-grad)"
        />

        <path
          d={line}
          fill="none"
          stroke="var(--accent-cyan)"
          strokeWidth="2.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <circle
          cx="350"
          cy={y(series.at(-1))}
          r="4"
          fill="var(--accent-cyan)"
        />
      </svg>

      <div className="wd-history-footer">
        <span>26 weeks ago</span>
        <strong>
          {formatUnits(total)} units / 26 weeks
        </strong>
        <span>Last week</span>
      </div>
    </section>
  );
}
