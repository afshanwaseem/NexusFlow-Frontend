import { CalendarDays, Database } from "lucide-react";
import { SNAPSHOT_LABEL } from "../../data/overviewData";

/*
  One page header for every screen, so titles, badges and
  actions line up the same way across the application.
*/
export default function PageHeader({
  eyebrow,
  title,
  accent,
  description,
  actions,
  badges = [],
  showSnapshot = true,
}) {
  return (
    <header className="nf-page-header">
      <div className="nf-page-header-copy">
        {eyebrow && (
          <div className="nf-page-eyebrow">
            <span className="nf-page-eyebrow-dot" />
            {eyebrow}
          </div>
        )}

        <h1>
          {title}
          {accent && <> <span>{accent}</span></>}
        </h1>

        {description && <p>{description}</p>}
      </div>

      <div className="nf-page-header-side">
        <div className="nf-page-badges">
          {showSnapshot && (
            <span className="nf-page-badge">
              <CalendarDays size={13} />
              Data as of {SNAPSHOT_LABEL}
            </span>
          )}

          <span className="nf-page-badge cyan">
            <Database size={13} />
            NexusFlow Network · 62 warehouses
          </span>

          {badges.map(badge => (
            <span key={badge} className="nf-page-badge">
              {badge}
            </span>
          ))}
        </div>

        {actions && (
          <div className="nf-page-actions">{actions}</div>
        )}
      </div>
    </header>
  );
}
