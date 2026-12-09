import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Minus,
  Plus,
  LocateFixed,
  Route,
  Waypoints,
  Tags,
  Maximize2,
} from "lucide-react";

import { PAKISTAN_PATH } from "../../assets/pakistanSvg";
import { MEDICINES, REGIONS, REGION_SHORT } from "../../data/overviewData";
import { fmt, poolDays, status, statusClass } from "./OverviewCommon";
import "./NetworkMap.css";

/*
  Pakistan network map.

  City points are GeoNames town points from the dataset, projected into the
  620 × 540 artwork with a linear fit (x ≈ longitude, y ≈ latitude).
  Peer links: city pairs within the dataset's 200 km proxy radius.
  Flows: largest inter-city transfers dispatched in the last 7 days.
*/

const FULL = { x: 78, y: 26, w: 486, h: 470 };

// Kasur sits on the border; the 66-point outline is coarse there.
const NUDGE = { Kasur: { x: -6, y: 0 } };

const REGION_LABELS = [
  { name: "PUNJAB", x: 395, y: 282 },
  { name: "KHYBER PAKHTUNKHWA", x: 352, y: 176 },
  { name: "SINDH", x: 292, y: 410 },
  { name: "BALOCHISTAN", x: 196, y: 330 },
  { name: "GILGIT-BALTISTAN", x: 468, y: 64 },
  { name: "AJK", x: 452, y: 150 },
];

const REGION_VIEW = {
  Punjab: { x: 300, y: 120, w: 210, h: 260 },
  "Khyber Pakhtunkhwa": { x: 320, y: 60, w: 150, h: 160 },
  "Islamabad Capital Territory": { x: 380, y: 120, w: 80, h: 70 },
  "Azad Kashmir": { x: 400, y: 100, w: 90, h: 90 },
  "Gilgit-Baltistan": { x: 400, y: 40, w: 140, h: 120 },
  Sindh: { x: 220, y: 280, w: 190, h: 200 },
  Balochistan: { x: 150, y: 200, w: 240, h: 230 },
};

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

const point = city => {
  const n = NUDGE[city.name] || { x: 0, y: 0 };
  return { x: city.position.x + n.x, y: city.position.y + n.y };
};

export default function NetworkMap({
  cities,
  links = [],
  flows = [],
  warehouses,
  selectedCity,
  onSelect,
  query = "",
  compact = false,
  title = "Pakistan Supply Network",
  subtitle,
  cityBadge,
  cityTone,
  legend,
}) {
  const [medicine, setMedicine] = useState("All");
  const [region, setRegion] = useState("All");
  const [view, setView] = useState(FULL);
  const [hover, setHover] = useState(null);
  const [layers, setLayers] = useState({
    links: !compact,
    flows: true,
    labels: true,
  });

  const svgRef = useRef(null);
  const stageRef = useRef(null);
  const drag = useRef(null);

  const zoom = FULL.w / view.w;

  // ---------------------------------------------------------- city stats
  const stats = useMemo(() => {
    const map = {};
    cities.forEach(city => {
      const list = warehouses.filter(w => w.city === city.name);
      const meds = medicine === "All" ? MEDICINES : [medicine];
      const stock = list.reduce(
        (s, w) => s + meds.reduce((a, m) => a + (w.med[m]?.[0] || 0), 0),
        0
      );
      const days = poolDays(list, medicine);
      const critical = list.reduce(
        (s, w) => s + meds.filter(m => (w.med[m]?.[1] ?? 99) <= 1).length,
        0
      );
      map[city.name] = { list, stock, days, critical };
    });
    return map;
  }, [cities, warehouses, medicine]);

  const matches = city => {
    const q = query.trim().toLowerCase();
    const inRegion = region === "All" || city.province === region;
    if (!q) return inRegion;
    return (
      inRegion &&
      (city.name.toLowerCase().includes(q) ||
        city.province.toLowerCase().includes(q) ||
        stats[city.name].list.some(w =>
          `${w.id} ${w.label} ${w.area}`.toLowerCase().includes(q)
        ))
    );
  };

  const tone = city =>
    cityTone ? cityTone(city) : statusClass(stats[city.name].days);

  const counts = useMemo(() => {
    const c = { healthy: 0, risk: 0, critical: 0 };
    cities.forEach(city => {
      c[statusClass(stats[city.name].days)] += 1;
    });
    return c;
  }, [cities, stats]);

  // ------------------------------------------------------------ zooming
  const toSvg = useCallback((clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const m = svg.getScreenCTM();
    return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 };
  }, []);

  const zoomBy = useCallback((factor, cx, cy) => {
    setView(v => {
      const w = clamp(v.w / factor, 70, FULL.w);
      const h = (w * FULL.h) / FULL.w;
      const fx = cx ?? v.x + v.w / 2;
      const fy = cy ?? v.y + v.h / 2;
      return {
        x: clamp(fx - ((fx - v.x) * w) / v.w, FULL.x - 40, FULL.x + FULL.w - w + 40),
        y: clamp(fy - ((fy - v.y) * h) / v.h, FULL.y - 40, FULL.y + FULL.h - h + 40),
        w,
        h,
      };
    });
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;
    const onWheel = e => {
      e.preventDefault();
      const p = toSvg(e.clientX, e.clientY);
      zoomBy(e.deltaY < 0 ? 1.25 : 0.8, p.x, p.y);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [toSvg, zoomBy]);

  const focusRegion = name => {
    setRegion(name);
    setView(name === "All" ? FULL : REGION_VIEW[name] || FULL);
  };

  const focusCity = city => {
    const p = point(city);
    const w = Math.min(view.w, 150);
    const h = (w * FULL.h) / FULL.w;
    setView({ x: p.x - w / 2, y: p.y - h / 2, w, h });
  };

  // ------------------------------------------------------------ panning
  const onPointerDown = e => {
    if (e.target.closest?.("[data-city], button")) return;
    drag.current = { sx: e.clientX, sy: e.clientY, view, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = e => {
    if (!drag.current) return;
    const svg = svgRef.current;
    const rect = svg.getBoundingClientRect();
    const scale = drag.current.view.w / rect.width;
    const dx = (e.clientX - drag.current.sx) * scale;
    const dy = (e.clientY - drag.current.sy) * scale;
    if (Math.abs(dx) + Math.abs(dy) > 2) drag.current.moved = true;
    setView({ ...drag.current.view, x: drag.current.view.x - dx, y: drag.current.view.y - dy });
  };

  const onPointerUp = e => {
    drag.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  // ----------------------------------------------------------- tooltip
  const hovered = cities.find(c => c.name === hover);
  const tip = (() => {
    if (!hovered || !svgRef.current || !stageRef.current) return null;
    const p = point(hovered);
    const m = svgRef.current.getScreenCTM();
    const r = stageRef.current.getBoundingClientRect();
    if (!m) return null;
    const sx = p.x * m.a + m.e - r.left;
    const sy = p.y * m.d + m.f - r.top;
    const left = sx + 250 > r.width ? sx - 248 : sx + 18;
    return { left: clamp(left, 8, r.width - 240), top: clamp(sy - 70, 8, r.height - 210) };
  })();

  const r = 1 / Math.sqrt(zoom);
  const rt = 1 / zoom ** 0.8;
  const byName = Object.fromEntries(cities.map(c => [c.name, c]));
  const maxFlow = Math.max(1, ...flows.map(f => f[2]));

  // Greedy label placement: most important cities first, skip labels that
  // would overlap one already placed (tries right side, then left side).
  const labelPlan = useMemo(() => {
    if (!layers.labels) return {};
    const z = FULL.w / view.w;
    const rr = 1 / Math.sqrt(z);
    const rt = 1 / z ** 0.8;
    // every visible dot is an obstacle for labels
    const placed = cities.map(c => {
      const p = point(c);
      const b = (3.2 + stats[c.name].list.length * 1.5) * rr;
      return { x: p.x - b, y: p.y - b, w: 2 * b, h: 2 * b, city: c.name };
    });
    const plan = {};
    const prio = c =>
      (c.name === selectedCity ? 1000 : 0) +
      (c.name === hover ? 900 : 0) +
      stats[c.name].list.length * 10 +
      (["Islamabad", "Lahore", "Peshawar", "Quetta", "Multan", "Karachi"].includes(c.name) ? 25 : 0) +
      stats[c.name].critical;
    const boxes = (x, y, w, h) => ({ x, y, w, h });
    const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    [...cities]
      .sort((a, b) => prio(b) - prio(a))
      .forEach(c => {
        const p = point(c);
        if (p.x < view.x || p.x > view.x + view.w || p.y < view.y || p.y > view.y + view.h) return;
        const base = (3.2 + stats[c.name].list.length * 1.5) * rr;
        const w = c.name.length * 5.5 * rt + 3 * rt;
        const h = 10.5 * rt;
        const options = [
          { side: "right", box: boxes(p.x + base + 2 * rr, p.y - h / 2, w, h) },
          { side: "left", box: boxes(p.x - base - 2 * rr - w, p.y - h / 2, w, h) },
          { side: "top", box: boxes(p.x - w / 2, p.y - base - h - 1 * rr, w, h) },
        ];
        const ok = options.find(o => !placed.some(b => b.city !== c.name && hit(b, o.box)));
        if (ok) {
          placed.push(ok.box);
          plan[c.name] = ok.side;
        }
      });
    return plan;
  }, [cities, stats, view, hover, selectedCity, layers.labels]);

  return (
    <section className={`nf-card nm-panel ${compact ? "is-compact" : ""}`} aria-label={title}>
      <div className="nm-head">
        <div>
          <span className="nm-eyebrow">
            <i /> LIVE NETWORK MAP
          </span>
          <h2>{title}</h2>
          <p>
            {subtitle ||
              `${cities.length} cities · ${warehouses.length} warehouses · ${REGIONS.length} regions`}
          </p>
        </div>

        {!compact && (
          <div className="nm-health">
            <span className="healthy"><b>{counts.healthy}</b> healthy</span>
            <span className="risk"><b>{counts.risk}</b> at risk</span>
            <span className="critical"><b>{counts.critical}</b> critical</span>
          </div>
        )}
      </div>

      <div className="nm-toolbar">
        {!compact && (
          <div className="nm-seg" role="group" aria-label="Medicine">
            {["All", ...MEDICINES].map(m => (
              <button
                key={m}
                type="button"
                className={medicine === m ? "active" : ""}
                aria-pressed={medicine === m}
                onClick={() => setMedicine(m)}
              >
                {m === "All" ? "All medicines" : m}
              </button>
            ))}
          </div>
        )}

        <div className="nm-seg nm-regions" role="group" aria-label="Region">
          {["All", ...REGIONS].map(name => (
            <button
              key={name}
              type="button"
              className={region === name ? "active" : ""}
              aria-pressed={region === name}
              title={name}
              onClick={() => focusRegion(name)}
            >
              {name === "All" ? "Pakistan" : REGION_SHORT[name]}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={stageRef}
        className="nm-stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onMouseLeave={() => setHover(null)}
      >
        <svg
          ref={svgRef}
          className="nm-svg"
          viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
          role="img"
          aria-label={`Map of Pakistan with ${cities.length} warehouse cities`}
        >
          <defs>
            <radialGradient id="nm-land" cx="62%" cy="32%" r="80%">
              <stop offset="0" stopColor="var(--nm-land-hi)" />
              <stop offset="1" stopColor="var(--nm-land-lo)" />
            </radialGradient>
            <pattern id="nm-dots" width="7" height="7" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r=".9" fill="var(--nm-dot)" />
            </pattern>
            <filter id="nm-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
            <linearGradient id="nm-flow" x1="0" x2="1">
              <stop offset="0" stopColor="#22D3EE" stopOpacity=".1" />
              <stop offset="1" stopColor="#22D3EE" />
            </linearGradient>
            <clipPath id="nm-clip">
              <path d={PAKISTAN_PATH} />
            </clipPath>
          </defs>

          {/* graticule */}
          <g className="nm-graticule">
            {[62, 64, 66, 68, 70, 72, 74, 76, 78].map(lon => {
              const x = 26.62 * (lon - 74.35) + 454.2;
              return (
                <g key={`lon${lon}`}>
                  <line x1={x} x2={x} y1={-40} y2={600} />
                  <text x={x + 3} y={FULL.y + FULL.h - 6}>{lon}°E</text>
                </g>
              );
            })}
            {[24, 26, 28, 30, 32, 34, 36, 38].map(lat => {
              const y = -32.9 * (lat - 31.55) + 222.2;
              return (
                <g key={`lat${lat}`}>
                  <line x1={-40} x2={700} y1={y} y2={y} />
                  <text x={FULL.x + 4} y={y - 3}>{lat}°N</text>
                </g>
              );
            })}
          </g>

          {/* country */}
          <path d={PAKISTAN_PATH} className="nm-glow" filter="url(#nm-glow)" />
          <path d={PAKISTAN_PATH} transform="translate(0 7)" className="nm-shadow" />
          <path d={PAKISTAN_PATH} fill="url(#nm-land)" className="nm-land" />
          <path d={PAKISTAN_PATH} fill="url(#nm-dots)" />
          <path d={PAKISTAN_PATH} className="nm-border" />

          <g className="nm-region-labels" clipPath="url(#nm-clip)">
            {REGION_LABELS.map(l => (
              <text key={l.name} x={l.x} y={l.y} style={{ fontSize: 9 * r + 2 }}>
                {l.name}
              </text>
            ))}
          </g>

          {/* peer links */}
          {layers.links && (
            <g className="nm-links" style={{ strokeWidth: 0.7 * r }}>
              {links.map(([a, b]) => {
                const p = byName[a] && point(byName[a]);
                const q = byName[b] && point(byName[b]);
                if (!p || !q) return null;
                const dim = !(matches(byName[a]) || matches(byName[b]));
                return (
                  <line
                    key={`${a}-${b}`}
                    x1={p.x}
                    y1={p.y}
                    x2={q.x}
                    y2={q.y}
                    className={dim ? "dim" : ""}
                  />
                );
              })}
            </g>
          )}

          {/* transfer flows */}
          {layers.flows && (
            <g className="nm-flows">
              {flows.map(([a, b, qty], i) => {
                const p = byName[a] && point(byName[a]);
                const q = byName[b] && point(byName[b]);
                if (!p || !q) return null;
                const mx = (p.x + q.x) / 2;
                const my = (p.y + q.y) / 2;
                const dx = q.x - p.x;
                const dy = q.y - p.y;
                const len = Math.hypot(dx, dy) || 1;
                const bend = Math.min(60, len * 0.28);
                const cx = mx - (dy / len) * bend;
                const cy = my + (dx / len) * bend;
                const d = `M${p.x},${p.y} Q${cx},${cy} ${q.x},${q.y}`;
                const w = (0.8 + (2.4 * qty) / maxFlow) * r;
                return (
                  <g key={`${a}-${b}`}>
                    <path d={d} className="nm-flow-base" style={{ strokeWidth: w }} />
                    <path
                      d={d}
                      className="nm-flow-dash"
                      style={{ strokeWidth: w, animationDelay: `${-i * 0.37}s` }}
                    >
                      <title>{`${a} → ${b}: ${fmt(qty)} units in the last 7 days`}</title>
                    </path>
                  </g>
                );
              })}
            </g>
          )}

          {/* cities */}
          <g className="nm-cities">
            {cities.map(city => {
              const p = point(city);
              const s = stats[city.name];
              const n = s.list.length;
              const base = (3.2 + n * 1.5) * r;
              const t = tone(city);
              const on = matches(city);
              const chosen = selectedCity === city.name;
              const side = on ? labelPlan[city.name] : null;
              return (
                <g
                  key={city.name}
                  data-city={city.name}
                  className={`nm-city ${t} ${on ? "" : "dim"} ${chosen ? "chosen" : ""}`}
                  transform={`translate(${p.x} ${p.y})`}
                  tabIndex={on ? 0 : -1}
                  role="button"
                  aria-label={`${city.name}, ${city.province}: ${n} warehouse${n > 1 ? "s" : ""}, ${s.days.toFixed(1)} days of cover, ${status(s.days)}`}
                  onMouseEnter={() => setHover(city.name)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(city.name)}
                  onBlur={() => setHover(null)}
                  onClick={() => onSelect?.(city.name)}
                  onDoubleClick={() => focusCity(city)}
                  onKeyDown={e => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelect?.(city.name);
                    }
                  }}
                >
                  {t === "critical" && <circle className="nm-pulse" r={base * 2.6} />}
                  <circle className="nm-halo" r={base * 1.9} />
                  <circle className="nm-dot" r={base} style={{ strokeWidth: 1.4 * r }} />
                  {n > 1 && (
                    <text className="nm-count" y={1.9 * r} style={{ fontSize: 5.6 * r }}>
                      {n}
                    </text>
                  )}
                  {cityBadge?.(city) > 0 && (
                    <g transform={`translate(${base * 0.9} ${-base * 0.9})`}>
                      <circle className="nm-badge" r={4.4 * r} />
                      <text className="nm-badge-text" y={1.8 * r} style={{ fontSize: 5.4 * r }}>
                        {cityBadge(city)}
                      </text>
                    </g>
                  )}
                  {side && (
                    <text
                      className="nm-label"
                      textAnchor={side === "right" ? "start" : side === "left" ? "end" : "middle"}
                      x={side === "right" ? base + 2.5 * rt : side === "left" ? -base - 2.5 * rt : 0}
                      y={side === "top" ? -base - 3 * rt : 3 * rt}
                      style={{ fontSize: 8.4 * rt, strokeWidth: 3 * rt }}
                    >
                      {city.name}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* zoom + layer controls */}
        <div className="nm-controls">
          <button type="button" title="Zoom in" onClick={() => zoomBy(1.4)}><Plus size={16} /></button>
          <button type="button" title="Zoom out" onClick={() => zoomBy(1 / 1.4)}><Minus size={16} /></button>
          <button type="button" title="Show all of Pakistan" onClick={() => focusRegion("All")}><Maximize2 size={15} /></button>
          {selectedCity && byName[selectedCity] && (
            <button type="button" title={`Zoom to ${selectedCity}`} onClick={() => focusCity(byName[selectedCity])}>
              <LocateFixed size={15} />
            </button>
          )}
        </div>

        <div className="nm-layers">
          <button
            type="button"
            className={layers.links ? "on" : ""}
            onClick={() => setLayers(l => ({ ...l, links: !l.links }))}
            title="Peer links within 200 km"
          >
            <Waypoints size={14} /> Peer links
          </button>
          <button
            type="button"
            className={layers.flows ? "on" : ""}
            onClick={() => setLayers(l => ({ ...l, flows: !l.flows }))}
            title="Largest transfers in the last 7 days"
          >
            <Route size={14} /> Transfer flows
          </button>
          <button
            type="button"
            className={layers.labels ? "on" : ""}
            onClick={() => setLayers(l => ({ ...l, labels: !l.labels }))}
          >
            <Tags size={14} /> Labels
          </button>
        </div>

        <div className="nm-zoom-readout">{zoom.toFixed(1)}×</div>

        {hovered && tip && (
          <div className="nm-tip" style={tip} role="status">
            <div className="nm-tip-head">
              <div>
                <strong>{hovered.name}</strong>
                <small>{hovered.province}</small>
              </div>
              <span className={`nm-chip ${statusClass(stats[hovered.name].days)}`}>
                {status(stats[hovered.name].days)}
              </span>
            </div>
            <div className="nm-tip-row">
              <span>Warehouses</span>
              <b>{stats[hovered.name].list.map(w => w.id).join(", ")}</b>
            </div>
            <div className="nm-tip-row">
              <span>Stock · {medicine === "All" ? "all medicines" : medicine}</span>
              <b>{fmt(stats[hovered.name].stock)} units</b>
            </div>
            <div className="nm-tip-row">
              <span>Days of cover</span>
              <b>{stats[hovered.name].days.toFixed(1)} days</b>
            </div>
            <div className="nm-tip-row">
              <span>Series ≤ 1 day</span>
              <b>{stats[hovered.name].critical}</b>
            </div>
            <div className="nm-tip-row">
              <span>Shipments in transit</span>
              <b>{hovered.inbound}</b>
            </div>
            {cityBadge?.(hovered) > 0 && (
              <div className="nm-tip-row">
                <span>Open alerts</span>
                <b>{cityBadge(hovered)}</b>
              </div>
            )}
            <small className="nm-tip-foot">Click to open · double-click to zoom</small>
          </div>
        )}
      </div>

      <div className="nm-foot">
        {legend || (
          <div className="nm-legend">
            <span><i className="healthy" /> Healthy &gt; 3 days</span>
            <span><i className="risk" /> At risk ≤ 3 days</span>
            <span><i className="critical" /> Critical ≤ 1 day</span>
            <span><i className="size" /> Size = warehouses in city</span>
            {layers.flows && <span><i className="flow" /> Transfers, last 7 days</span>}
          </div>
        )}
        <small>Scroll to zoom · drag to pan · GeoNames town points</small>
      </div>
    </section>
  );
}
