import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  Boxes,
  Download,
  ShieldAlert,
  TriangleAlert,
  Warehouse,
} from "lucide-react";

import "./Overview.css";

import {
  initialOverviewData,
  PERMISSIONS,
  REGIONS,
  REGION_SHORT,
  MEDICINES,
} from "../../data/overviewData";

import {
  fmt,
  poolDays,
  statusClass,
  totalStock,
} from "../../components/Overview/OverviewCommon";

import PageHeader from "../../components/layout/PageHeader";
import { KpiCard, KpiGrid } from "../../components/common/KpiCard";
import NetworkMap from "../../components/Overview/NetworkMap";
import WarehouseCards from "../../components/Overview/WarehouseCards";
import OverviewDrawer from "../../components/Overview/OverviewDrawer";

const DRAFT_KEY = "nexusflow-transfer-drafts-v3";

const getSaved = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

const warehouses = initialOverviewData.warehouses;
const cities = initialOverviewData.cities;

export default function OverviewPage({
  role = "Warehouse Administrator",
  query = "",
  setQuery = () => {},
  newTransferRequest = 0,
  onNavigate,
}) {
  const [drafts, setDrafts] = useState(() => getSaved(DRAFT_KEY, []));
  const [selectedCity, setSelectedCity] = useState(null);
  const [medicine, setMedicine] = useState("All");
  const [risk, setRisk] = useState("All");
  const [panel, setPanel] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(drafts));
    } catch {
      /* storage unavailable */
    }
  }, [drafts]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 3700);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!selectedCity) return undefined;
    const timer = setTimeout(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document
        .getElementById("nf-warehouses")
        ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }, 90);
    return () => clearTimeout(timer);
  }, [selectedCity]);

  useEffect(() => {
    if (newTransferRequest > 0 && PERMISSIONS[role]?.includes("transfers")) {
      setPanel({ type: "transfer" });
    }
  }, [newTransferRequest, role]);

  const selectCity = name => {
    setSelectedCity(name);
    setMedicine("All");
    setRisk("All");
    setQuery("");
  };

  const clearCity = () => {
    setSelectedCity(null);
    setRisk("All");
    setMedicine("All");
  };

  const openScreen = key => {
    if (!PERMISSIONS[role]?.includes(key)) {
      setToast("Not available for your role");
      return;
    }
    onNavigate?.(key);
  };

  const onSave = draft => {
    setDrafts(prev => [draft, ...prev]);
    setPanel({ type: "drafts" });
    setToast("Transfer draft saved locally. No stock was moved.");
  };

  const exportCSV = city => {
    const rows = [[
      "Warehouse ID", "Warehouse", "City", "Region", "Service area",
      "Medicine", "Reported stock units", "Days of cover",
      "28-day demand rate", "In transit", "Capacity", "Report date",
    ]];

    warehouses
      .filter(w => !city || w.city === city)
      .forEach(w => {
        MEDICINES.forEach(m => {
          const d = w.detail[m];
          rows.push([
            w.id, w.label, w.city, w.province, w.area, m,
            w.med[m][0], w.med[m][1], d.dailyRate, d.inTransit,
            d.capacity, d.reportDate,
          ]);
        });
      });

    const csv = rows
      .map(row => row.map(cell => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\r\n");

    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `NexusFlow-${city || "National"}-Stock-${initialOverviewData.snapshot.replace(/\s/g, "")}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
    setToast(`Exported ${city ? city : "all 62 warehouses"} as CSV`);
  };

  // ---------------------------------------------------------- KPIs
  const cards = useMemo(() => {
    const units = warehouses.reduce((s, w) => s + totalStock(w), 0);
    const inTransit = warehouses.reduce(
      (s, w) => s + Object.values(w.detail).reduce((a, d) => a + d.inTransit, 0),
      0
    );
    const atRisk = warehouses.filter(w => poolDays([w]) <= 3).length;
    const critical = warehouses.filter(w => poolDays([w]) <= 1).length;

    return [
      {
        label: "Reported Stock",
        value: units,
        unit: "units",
        hint: `${fmt(inTransit)} units in transit · 3 medicines`,
        icon: Boxes,
        tone: "blue",
      },
      {
        label: "Warehouses at Risk",
        value: atRisk,
        hint: `${critical} critical (≤ 1 day) of ${warehouses.length}`,
        icon: Warehouse,
        tone: "amber",
      },
      {
        label: "Pending Transfers",
        value: initialOverviewData.pendingTransfers,
        hint: "Human approval required",
        icon: ArrowLeftRight,
        tone: "cyan",
      },
      {
        label: "Hoarding Alerts",
        value: initialOverviewData.openAlerts,
        hint: "High / medium risk, unconfirmed",
        icon: ShieldAlert,
        tone: "pink",
      },
    ];
  }, []);

  // ------------------------------------------------- right rail data
  const regionRows = useMemo(
    () =>
      REGIONS.map(region => {
        const list = warehouses.filter(w => w.province === region);
        return {
          region,
          count: list.length,
          cities: new Set(list.map(w => w.city)).size,
          days: poolDays(list),
        };
      }),
    []
  );

  const lowest = useMemo(
    () =>
      warehouses
        .flatMap(w =>
          MEDICINES.map(m => ({ w, m, units: w.med[m][0], days: w.med[m][1] }))
        )
        .sort((a, b) => a.days - b.days || a.units - b.units)
        .slice(0, 5),
    []
  );

  const maxRegionDays = Math.max(...regionRows.map(r => r.days), 1);

  return (
    <div className="nexus-overview">
      <div className="nf-ambient" aria-hidden="true" />

      <div className="nf-main">
        <section className="nf-content">
          <PageHeader
            eyebrow="Operations · National command center"
            title="National Supply"
            accent="Overview"
            description={`Live stock position for ${warehouses.length} warehouses in ${cities.length} cities across Pakistan, with transfers and hoarding alerts waiting for review.`}
            actions={
              <button type="button" className="nf-btn nf-btn-primary" onClick={() => exportCSV()}>
                <Download size={15} />
                Export snapshot
              </button>
            }
          />

          <KpiGrid label="National stock summary">
            {cards.map(card => (
              <KpiCard key={card.label} {...card} />
            ))}
          </KpiGrid>

          <div className="nf-row nf-row-2-1 nf-overview-row">
            <NetworkMap
              cities={cities}
              links={initialOverviewData.routes}
              flows={initialOverviewData.flows}
              warehouses={warehouses}
              selectedCity={selectedCity}
              onSelect={selectCity}
              query={query}
            />

            <aside className="nf-rail">
              <div className="nf-card nf-rail-card">
                <div className="nf-rail-head">
                  <h2>Today's actions</h2>
                  <span className="nf-rail-tag">Human review</span>
                </div>

                <button type="button" className="nf-action-tile cyan" onClick={() => openScreen("transfers")}>
                  <span className="nf-action-icon"><ArrowLeftRight size={18} /></span>
                  <span className="nf-action-copy">
                    <strong>{initialOverviewData.pendingTransfers} transfer proposals</strong>
                    <small>Check donor stock, lead time and report freshness</small>
                  </span>
                  <ArrowRight size={16} />
                </button>

                <button type="button" className="nf-action-tile pink" onClick={() => openScreen("alerts")}>
                  <span className="nf-action-icon"><ShieldAlert size={18} /></span>
                  <span className="nf-action-copy">
                    <strong>{initialOverviewData.openAlerts} hoarding alerts</strong>
                    <small>Requests above aligned need · not proof</small>
                  </span>
                  <ArrowRight size={16} />
                </button>
              </div>

              <div className="nf-card nf-rail-card">
                <div className="nf-rail-head">
                  <h2>Regions</h2>
                  <span className="nf-rail-tag">Days of cover</span>
                </div>

                <div className="nf-region-list">
                  {regionRows.map(r => (
                    <div key={r.region} className="nf-region-row" title={r.region}>
                      <div className="nf-region-name">
                        <strong>{REGION_SHORT[r.region]}</strong>
                        <small>{r.count} wh · {r.cities} {r.cities === 1 ? "city" : "cities"}</small>
                      </div>
                      <div className="nf-region-bar">
                        <span
                          className={statusClass(r.days)}
                          style={{ width: `${Math.max(6, (100 * r.days) / maxRegionDays)}%` }}
                        />
                      </div>
                      <b>{r.days.toFixed(1)}d</b>
                    </div>
                  ))}
                </div>
              </div>

              <div className="nf-card nf-rail-card">
                <div className="nf-rail-head">
                  <h2>Lowest cover</h2>
                  <span className="nf-rail-tag danger"><TriangleAlert size={12} /> Watch</span>
                </div>

                <div className="nf-low-list">
                  {lowest.map(({ w, m, units, days }) => (
                    <button
                      key={`${w.id}-${m}`}
                      type="button"
                      className="nf-low-row"
                      onClick={() => setPanel({ type: "warehouse", warehouse: w })}
                    >
                      <span className={`nf-low-dot ${statusClass(days)}`} />
                      <span className="nf-low-copy">
                        <strong>{w.city} · {w.id}</strong>
                        <small>{m} · {fmt(units)} units</small>
                      </span>
                      <b>{days.toFixed(1)}d</b>
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </div>

          <WarehouseCards
            city={selectedCity}
            warehouses={warehouses}
            medicine={medicine}
            onMedicine={setMedicine}
            risk={risk}
            onRisk={setRisk}
            query={query}
            onClear={clearCity}
            onInspect={warehouse => setPanel({ type: "warehouse", warehouse })}
            onExport={exportCSV}
          />
        </section>
      </div>

      {drafts.length > 0 && (
        <button type="button" className="nf-draft-floating" onClick={() => setPanel({ type: "drafts" })}>
          Drafts ({fmt(drafts.length)})
        </button>
      )}

      {toast && (
        <div className="nf-toast" role="status">
          {toast}
        </div>
      )}

      <OverviewDrawer
        panel={panel}
        onClose={() => setPanel(null)}
        cities={cities}
        warehouses={warehouses}
        onUpdate={() => {}}
        onSave={onSave}
        drafts={drafts}
      />
    </div>
  );
}
