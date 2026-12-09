
import { useState } from "react";

import {
  clamp,
  formatUnits,
} from "../../utils/forecastHelpers";

import { FORECAST_REFERENCE } from "../../data/warehouseDetailData";
import { formatDate } from "../../data/overviewData";

const FORECAST_REFERENCE_LABEL = formatDate(FORECAST_REFERENCE);

// ==========================================
// CHART DIMENSIONS
// ==========================================

const W = 780;
const H = 315;

const LEFT = 58;
const RIGHT = 22;
const TOP = 25;
const BOTTOM = 48;

// ==========================================
// FORECAST CHART COMPONENT
// ==========================================

export default function ForecastChart({
  forecast = [],
  network = false,
}) {
  const [is3D, setIs3D] = useState(true);
  const [hover, setHover] = useState(null);

  // Prevent chart errors when data is unavailable
  if (!forecast.length) {
    return (
      <section className="wd-glass wd-panel">
        <h2>13-Week Demand Forecast</h2>
        <p>No forecast data available.</p>
      </section>
    );
  }

  // ==========================================
  // CHART SCALING
  // ==========================================

  const max =
    Math.max(
      1,
      ...forecast.map(d => (network ? d.p50 : d.p90))
    ) * 1.16;

  const plotWidth = W - LEFT - RIGHT;
  const plotHeight = H - TOP - BOTTOM;

  // Horizontal position
  const x = i =>
    LEFT +
    (i * plotWidth) /
      Math.max(1, forecast.length - 1);

  // Vertical position
  const y = value =>
    TOP +
    plotHeight * (1 - value / max);

  // ==========================================
  // CREATE SVG PATHS
  // ==========================================

  const pathFor = key =>
    forecast
      .map(
        (d, i) =>
          `${i === 0 ? "M" : "L"}${x(i)} ${y(
            d[key]
          )}`
      )
      .join(" ");

  // Upper and lower prediction interval
  const area =
    pathFor("p90") +
    " " +
    [...forecast]
      .reverse()
      .map(
        d =>
          `L${x(d.week - 1)} ${y(d.p10)}`
      )
      .join(" ") +
    " Z";

  // Active hover point
  const active =
    hover !== null
      ? forecast[hover]
      : null;

  // ==========================================
  // UPDATED HOVER TOOLTIP FUNCTION
  // ==========================================

  const handleMove = e => {
    const bounds =
      e.currentTarget.getBoundingClientRect();

    const ratio = clamp(
      (e.clientX - bounds.left) / bounds.width,
      0,
      1
    );

    const index = clamp(
      Math.round(
        ratio * (forecast.length - 1)
      ),
      0,
      forecast.length - 1
    );

    setHover(index);
  };

  const handleLeave = () => {
    setHover(null);
  };

  // ==========================================
  // COMPONENT UI
  // ==========================================

  return (
    <section className="wd-glass wd-panel wd-forecast-panel">

      {/* ====================================
          HEADER
          ==================================== */}

      <div className="wd-panel-head">
        <div>
          <span className="wd-eyebrow">
            PREDICTIVE ANALYTICS
          </span>

          <h2>
            13-Week Demand Forecast
          </h2>

          <p>
            {network
              ? "Network P50 total · units per week"
              : "P50 median forecast · P10–P90 prediction interval · units per week"}
          </p>
        </div>

        <div className="wd-inline-actions">

          {/* 3D / 2D TOGGLE */}
          <button
            type="button"
            className={`wd-small-btn ${
              is3D ? "active" : ""
            }`}
            onClick={() =>
              setIs3D(prev => !prev)
            }
          >
            {is3D
              ? "◈ 3D View"
              : "▤ 2D View"}
          </button>

          <span className="wd-caption-pill">
            {network
              ? "NETWORK"
              : "WAREHOUSE"}
          </span>

        </div>
      </div>

      {/* ====================================
          FORECAST CHART
          ==================================== */}

      <div className="wd-chart-stage">

        <div
          className={`wd-chart-tilt ${
            is3D ? "is-tilted" : ""
          }`}
        >

          <svg
            className="wd-forecast-svg"
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="Interactive 13-week demand forecast showing P10, P50, and P90 values"
          >

            {/* GRADIENT */}
            <defs>
              <linearGradient
                id="wd-forecast-band"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0"
                  stopColor="#8B5CF6"
                  stopOpacity=".28"
                />

                <stop
                  offset="1"
                  stopColor="#8B5CF6"
                  stopOpacity=".04"
                />
              </linearGradient>
            </defs>

            {/* =================================
                HORIZONTAL GRID LINES
                ================================= */}

            {Array.from(
              { length: 5 },
              (_, j) => {
                const value =
                  (max * (4 - j)) / 4;

                const yy = y(value);

                return (
                  <g key={j}>

                    <line
                      className="wd-chart-gridline"
                      x1={LEFT}
                      x2={W - RIGHT}
                      y1={yy}
                      y2={yy}
                    />

                    <text
                      className="wd-axis-label"
                      x={LEFT - 12}
                      y={yy + 4}
                      textAnchor="end"
                    >
                      {formatUnits(value)}
                    </text>

                  </g>
                );
              }
            )}

            {/* =================================
                X-AXIS WEEK LABELS
                ================================= */}

            {forecast.map((d, i) => (
              <text
                key={d.week}
                className="wd-axis-label"
                x={x(i)}
                y={H - 17}
                textAnchor="middle"
              >
                {d.date}
              </text>
            ))}

            {/* =================================
                P10–P90 UNCERTAINTY BAND
                ================================= */}

            {/* FR-18 / FT-27: no network band until an aggregation method is agreed */}
            {!network && (
              <>
                <path
                  d={area}
                  fill="url(#wd-forecast-band)"
                />

                {/* P10 lower boundary */}
                <path
                  d={pathFor("p10")}
                  className="wd-boundary-line"
                />

                {/* P90 upper boundary */}
                <path
                  d={pathFor("p90")}
                  className="wd-boundary-line"
                />
              </>
            )}

            {/* =================================
                P50 MEDIAN FORECAST LINE
                ================================= */}

            {/* Background glow */}
            <path
              d={pathFor("p50")}
              className="wd-median-glow"
            />

            {/* Main forecast line */}
            <path
              d={pathFor("p50")}
              className="wd-median-line"
            />

            {/* =================================
                HOVER INDICATORS
                ================================= */}

            {active && (
              <g pointerEvents="none">

                {/* Vertical guide */}
                <line
                  x1={x(hover)}
                  x2={x(hover)}
                  y1={TOP}
                  y2={H - BOTTOM}
                  className="wd-hover-line"
                />

                {/* Highlighted point */}
                <circle
                  cx={x(hover)}
                  cy={y(active.p50)}
                  r="6"
                  fill="var(--accent-cyan)"
                  stroke="#0D1430"
                  strokeWidth="3"
                />

              </g>
            )}

            {/* =================================
                INVISIBLE HOVER AREA
                ================================= */}

            <rect
              x={LEFT}
              y={TOP}
              width={plotWidth}
              height={plotHeight}
              fill="transparent"
              style={{
                cursor: "crosshair",
              }}
              onPointerMove={handleMove}
              onPointerLeave={handleLeave}
            />

          </svg>
        </div>

        {/* ====================================
            HOVER TOOLTIP
            ==================================== */}

        {active && (
          <div
            className="wd-chart-tooltip"
            style={{
              left: `${
                clamp(
                  (x(hover) / W) * 100,
                  16,
                  82
                )
              }%`,
            }}
          >

            <strong>
              Week {active.week} · {active.date}
            </strong>

            {!network && (
              <div>
                <span>P10 Lower</span>
                <b>{formatUnits(active.p10)}</b>
              </div>
            )}

            <div>
              <span>{network ? "Network P50 total" : "P50 Median"}</span>
              <b>{formatUnits(active.p50)}</b>
            </div>

            {!network && (
              <div>
                <span>P90 Upper</span>
                <b>{formatUnits(active.p90)}</b>
              </div>
            )}

          </div>
        )}

      </div>

      {/* ====================================
          CHART LEGEND
          ==================================== */}

      <div className="wd-chart-legend">

        <span>
          <i className="wd-key median" />
          P50 Forecast
        </span>

        {!network && (
          <span>
            <i className="wd-key range" />
            P10–P90 Interval
          </span>
        )}

        <span className="wd-legend-unit">
          UNITS / WEEK
        </span>

      </div>

      {/* ====================================
          FORECAST METADATA
          ==================================== */}

      <div className="wd-chart-meta">

        <div>
          <small>FORECAST ORIGIN</small>
          <strong>
            {FORECAST_REFERENCE_LABEL} (Sunday)
          </strong>
        </div>

        <div>
          <small>RUN REFERENCE</small>
          <strong>
            NexusFlow baseline run
          </strong>
        </div>

        <div>
          <small>MODEL STATUS</small>
          <strong>
            Empirical baseline · 26 weeks
          </strong>
        </div>

      </div>

      {/* ====================================
          NETWORK VIEW NOTE
          ==================================== */}

      {network && (
        <p className="wd-info-note">
          Network view shows the P50 total only.
          A network P10–P90 range is not the sum of
          warehouse ranges, so it stays hidden until
          the team agrees how to calculate it.
        </p>
      )}

    </section>
  );
}
