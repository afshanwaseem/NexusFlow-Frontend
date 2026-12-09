
import {
  formatUnits,
} from "../../utils/forecastHelpers";

export default function PlanningInsights({
  medicine,
  forecast,
  days,
  gapWeek,
  network,
}) {
  const avg =
    forecast.reduce(
      (sum, d) => sum + d.p50,
      0
    ) / Math.max(1, forecast.length);

  const items = [
    {
      icon: "◈",
      title: "Demand trajectory",
      text: `Baseline ${medicine} P50 averages
      ${formatUnits(avg)} units/week.
      The empirical baseline repeats the same
      quantiles across all 13 weeks.`,
    },
    {
      icon: "⚠",
      title: "Coverage watch",
      text: gapWeek
        ? `Stock crosses the projected cumulative
           P50 demand in week ${gapWeek}.
           Consider a reviewed replenishment plan.`
        : `Reported stock covers the projected
           median demand for the 13-week horizon.
           Recheck after new supply data arrives.`,
    },
    {
      icon: "◎",
      title: "Planning scope",
      text: network
        ? `Network view adds the P50 of all 62
           warehouses. No network P10–P90 range is
           shown until an aggregation method is agreed.`
        : `Coverage is ${days.toFixed(1)} days at
           the selected warehouse. Switching
           warehouses changes this forecast
           independently.`,
    },
  ];

  return (
    <section className="wd-glass wd-panel">
      <div className="wd-panel-head">
        <div>
          <h2>AI Planning Insights</h2>
          <p>
            Explanations derived from network calculations
          </p>
        </div>

        <span className="wd-caption-pill cyan">
          DECISION SUPPORT
        </span>
      </div>

      <div className="wd-insights">
        {items.map(item => (
          <div
            className="wd-insight"
            key={item.title}
          >
            <span
              className="wd-insight-icon"
              aria-hidden="true"
            >
              {item.icon}
            </span>

            <div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          </div>
        ))}
      </div>

      <small className="wd-footnote">
        Rule-based explanations of the forecast
        baseline, not output from a trained model.
      </small>
    </section>
  );
}
