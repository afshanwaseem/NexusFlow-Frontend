import { NETWORK } from "../../data/overviewData";

/* Single footer used by every screen (rendered once in App.jsx). */
export default function AppFooter() {
  const c = NETWORK.counts;

  return (
    <footer className="nf-app-footer">
      <div className="nf-app-footer-brand">
        <span className="nf-app-footer-logo">N</span>
        <div>
          <strong>NexusFlow</strong>
          <small>AI-assisted pharmaceutical supply planning · FYP 2026–27</small>
        </div>
      </div>

      <div className="nf-app-footer-stats">
        <span><b>{c.warehouses}</b> warehouses</span>
        <span><b>{c.cities}</b> cities</span>
        <span><b>{c.series}</b> stock series</span>
        <span><b>{c.provinces}</b> regions</span>
      </div>

      <p>
        Human approval is required for every transfer and alert decision.
        NexusFlow never moves stock automatically.
      </p>
    </footer>
  );
}
