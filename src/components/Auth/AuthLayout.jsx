import { ShieldCheck, Activity, ArrowLeftRight, ChartColumn } from "lucide-react";
import { PAKISTAN_PATH } from "../../assets/pakistanSvg";
import { NETWORK } from "../../data/overviewData";
import "./Auth.css";

const FEATURES = [
  { icon: Activity, title: "National stock visibility", text: "Reported stock and days of cover for every warehouse." },
  { icon: ArrowLeftRight, title: "Guided transfers", text: "Safety-checked proposals with human approval." },
  { icon: ShieldCheck, title: "Hoarding risk review", text: "Evidence-based alerts for authorised reviewers." },
  { icon: ChartColumn, title: "Reports & audit trail", text: "Performance, procurement and decision history." },
];

/* Split-screen frame shared by the login and sign-up pages. */
export default function AuthLayout({ children }) {
  const c = NETWORK.counts;

  return (
    <div className="auth-page">
      <aside className="auth-brand" aria-hidden="false">
        <div className="auth-brand-top">
          <span className="auth-logo">N</span>
          <div>
            <strong>NexusFlow</strong>
            <small>Supply Intelligence</small>
          </div>
        </div>

        <div className="auth-brand-copy">
          <span className="auth-chip">Pharmaceutical supply planning</span>
          <h1>
            Keep essential medicines <span>moving</span> across Pakistan.
          </h1>
          <p>
            One workspace for warehouse teams, reviewers, managers and administrators,
            with access matched to each role.
          </p>
        </div>

        <div className="auth-map" aria-hidden="true">
          <svg viewBox="80 26 486 470">
            <defs>
              <linearGradient id="auth-land" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0" stopColor="rgba(79,124,255,.35)" />
                <stop offset="1" stopColor="rgba(139,92,246,.18)" />
              </linearGradient>
            </defs>
            <path d={PAKISTAN_PATH} fill="url(#auth-land)" stroke="rgba(160,190,255,.6)" strokeWidth="1.4" />
            {NETWORK.cities.map((city, i) => (
              <g key={city.name} transform={`translate(${city.position.x} ${city.position.y})`}>
                <circle r="7" className="auth-map-halo" style={{ animationDelay: `${(i % 9) * 0.35}s` }} />
                <circle r={2.2 + city.warehouses.length} className="auth-map-dot" />
              </g>
            ))}
          </svg>
        </div>

        <ul className="auth-features">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <span><Icon size={17} /></span>
              <div>
                <strong>{title}</strong>
                <small>{text}</small>
              </div>
            </li>
          ))}
        </ul>

        <div className="auth-stats">
          <div><b>{c.warehouses}</b><small>Warehouses</small></div>
          <div><b>{c.cities}</b><small>Cities</small></div>
          <div><b>3</b><small>Medicines</small></div>
          <div><b>4</b><small>User roles</small></div>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-card">{children}</div>
        <p className="auth-legal">© 2026 NexusFlow · Final Year Project</p>
      </main>
    </div>
  );
}
