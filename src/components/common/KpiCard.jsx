import { useEffect, useState } from "react";
import "./KpiCard.css";

/*
  One KPI card used by every screen, so all summary rows share the
  same size, spacing and type.
    tone: blue | cyan | green | amber | red | violet | pink
*/

function useCountUp(value) {
  const numeric = typeof value === "number" && Number.isFinite(value);
  const [shown, setShown] = useState(numeric ? 0 : value);

  useEffect(() => {
    if (!numeric) {
      setShown(value);
      return undefined;
    }
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setShown(value);
      return undefined;
    }
    let id;
    let start;
    const step = t => {
      if (!start) start = t;
      const p = Math.min(1, (t - start) / 800);
      setShown(Math.round(value * (1 - (1 - p) ** 3)));
      if (p < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [value, numeric]);

  return numeric ? shown.toLocaleString("en-US") : shown;
}

export function KpiCard({ label, value, unit, hint, icon: Icon, tone = "blue" }) {
  const display = useCountUp(value);

  return (
    <article className={`nf-kpi nf-kpi-${tone}`}>
      <div className="nf-kpi-top">
        <span className="nf-kpi-label">{label}</span>
        {Icon && (
          <span className="nf-kpi-icon" aria-hidden="true">
            <Icon size={18} strokeWidth={2} />
          </span>
        )}
      </div>

      <div className="nf-kpi-value">
        {display}
        {unit && <small>{unit}</small>}
      </div>

      {hint && <p className="nf-kpi-hint">{hint}</p>}
    </article>
  );
}

export function KpiGrid({ children, label }) {
  return (
    <section className="nf-kpi-grid" aria-label={label}>
      {children}
    </section>
  );
}

export default KpiCard;
