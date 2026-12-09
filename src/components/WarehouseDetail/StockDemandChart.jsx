
import {
  formatUnits,
  getStockGap,
} from "../../utils/forecastHelpers";

export default function StockDemandChart({
  forecast,
  stock,
}) {
  const { weeks, gapWeek } = getStockGap(
    forecast,
    stock
  );

  const max = Math.max(
    1,
    stock,
    ...weeks.map(w => w.cumulative)
  );

  return (
    <section className="wd-glass wd-panel">
      <div className="wd-panel-head">
        <div>
          <span className="wd-eyebrow">
            INVENTORY COVERAGE
          </span>

          <h2>Stock vs Cumulative Demand</h2>

          <p>
            Reported stock compared with
            forecast cumulative P50 demand
          </p>
        </div>

        <div className="wd-bar-legend">
          <span>
            <i className="stock" />
            Stock
          </span>

          <span>
            <i className="demand" />
            Demand
          </span>
        </div>
      </div>

      <div
        className={`wd-gap-alert ${
          gapWeek ? "danger" : "safe"
        }`}
      >
        <span>{gapWeek ? "⚠" : "✓"}</span>

        <p>
          {gapWeek ? (
            <>
              <strong>
                Projected stock gap in week {gapWeek}.
              </strong>{" "}
              Review replenishment plans; this is not
              an automatic transfer.
            </>
          ) : (
            <>
              <strong>
                No projected gap within 13 weeks.
              </strong>{" "}
              Reported stock covers forecast cumulative
              P50 demand.
            </>
          )}
        </p>
      </div>

      <div className="wd-bars-scroll">
        <div className="wd-bar-chart">
          {weeks.map(row => (
            <div
              key={row.week}
              className="wd-bar-week"
              title={`Week ${row.week}: stock ${formatUnits(
                stock
              )}, cumulative demand ${formatUnits(
                row.cumulative
              )}`}
            >
              <div className="wd-bar-pair">
                <div
                  className="wd-bar stock"
                  style={{
                    height: `${
                      Math.max(2, stock / max * 100)
                    }%`,
                  }}
                />

                <div
                  className={`wd-bar demand ${
                    row.shortfall > 0 ? "short" : ""
                  }`}
                  style={{
                    height: `${
                      Math.max(
                        2,
                        row.cumulative / max * 100
                      )
                    }%`,
                  }}
                />
              </div>

              <span
                className={
                  row.shortfall > 0 ? "short" : ""
                }
              >
                W{row.week}
              </span>
            </div>
          ))}
        </div>
      </div>

      <small className="wd-footnote">
        Assumes no incoming deliveries, outgoing
        transfers, or production receipts during the
        horizon. In-transit stock is shown separately.
      </small>
    </section>
  );
}
