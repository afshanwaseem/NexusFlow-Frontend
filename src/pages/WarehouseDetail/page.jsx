
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useSearchParams,
} from "react-router-dom";

import {
  Download,
} from "lucide-react";

import {
  initialOverviewData,
  MEDICINES,
} from "../../data/overviewData";

import {
  generateForecast,
  getScopeStock,
  getStockGap,
  exportForecastCSV,
} from "../../utils/forecastHelpers";

import WarehouseSelector from "../../components/WarehouseDetail/WarehouseSelector";
import WarehouseKPIs from "../../components/WarehouseDetail/WarehouseKPIs";
import ForecastChart from "../../components/WarehouseDetail/ForecastChart";
import StockDemandChart from "../../components/WarehouseDetail/StockDemandChart";
import InventoryCoverage from "../../components/WarehouseDetail/InventoryCoverage";
import DemandHistory from "../../components/WarehouseDetail/DemandHistory";
import PlanningInsights from "../../components/WarehouseDetail/PlanningInsights";
import ShipmentActivity from "../../components/WarehouseDetail/ShipmentActivity";

import PageHeader from "../../components/layout/PageHeader";
import { getSafetyDays } from "../../data/configStore";

import "./WarehouseDetail.css";

// Reuse the same warehouse records as Screen 1.
const warehouses = initialOverviewData.warehouses;

// Safety-stock days come from Configuration (set by the System Administrator, FR-23).
const thresholdsFor = warehouseId =>
  Object.fromEntries(MEDICINES.map(m => [m, getSafetyDays(warehouseId, m)]));

export default function WarehouseDetailPage() {
  const [params, setParams] = useSearchParams();

  // Supports /stock-levels?warehouse=KHI-W1
  // or /stock-levels?city=Lahore
  const initialWarehouse =
    warehouses.find(
      w => w.id === params.get("warehouse")
    ) ||
    warehouses.find(
      w => w.city === params.get("city")
    ) ||
    warehouses[0];

  const [warehouseId, setWarehouseId] = useState(
    initialWarehouse.id
  );

  const [medicine, setMedicine] = useState(
    MEDICINES.includes(params.get("medicine"))
      ? params.get("medicine")
      : MEDICINES[0]
  );

  const [network, setNetwork] = useState(false);


  const [toast, setToast] = useState("");

  // Dismiss status messages automatically.
  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(
      () => setToast(""),
      3500
    );

    return () => clearTimeout(timer);
  }, [toast]);

  const warehouse =
    warehouses.find(w => w.id === warehouseId) ||
    warehouses[0];

  const city = warehouse.city;

  // Change the warehouse and update the URL.
  const updateSelection = (
    id,
    med = medicine
  ) => {
    const w = warehouses.find(item => item.id === id);

    if (!w) return;

    setWarehouseId(id);
    setMedicine(med);
    setNetwork(false);

    setParams(
      {
        city: w.city,
        warehouse: w.id,
        medicine: med,
      },
      { replace: true }
    );
  };

  // Change the medicine across all Screen 2 charts.
  const updateMedicine = med => {
    setMedicine(med);

    setParams(
      {
        city,
        warehouse: warehouseId,
        medicine: med,
      },
      { replace: true }
    );
  };

  // Dataset baseline P10, P50 and P90.
  const forecast = useMemo(
    () =>
      generateForecast({
        warehouse,
        medicine,
        warehouses,
        network,
      }),
    [warehouse, medicine, network]
  );

  const { units, days } = getScopeStock(
    warehouse,
    medicine,
    warehouses,
    network
  );

  const { gapWeek } = useMemo(
    () => getStockGap(forecast, units),
    [forecast, units]
  );

  const toggleNetwork = () => {
    setNetwork(v => !v);

    setToast(
      "Switched forecast scope; inventory and shipments still show the selected warehouse."
    );
  };

  return (
    <div className="wd-page">
      <PageHeader
        eyebrow="Operations · Warehouse intelligence"
        title="Warehouse Intelligence"
        accent="& Forecast"
        description="13-week demand outlook, projected stock gaps and in-transit supply for any of the 62 warehouses."
        actions={
          <button
            className="nf-btn nf-btn-primary"
            type="button"
            onClick={() =>
              exportForecastCSV(
                forecast,
                warehouse.id,
                medicine,
                network
              )
            }
          >
            <Download size={15} />
            Export forecast CSV
          </button>
        }
      />

      {/* CITY, WAREHOUSE AND MEDICINE SELECTORS */}
      <WarehouseSelector
        city={city}
        onCityChange={newCity =>
          updateSelection(
            warehouses.find(
              w => w.city === newCity
            ).id
          )
        }
        warehouseId={warehouseId}
        onWarehouseChange={updateSelection}
        medicine={medicine}
        onMedicineChange={updateMedicine}
        warehouses={warehouses}
      />

      {/* FOUR KPI CARDS */}
      <WarehouseKPIs
        units={units}
        days={days}
        forecast={forecast}
        gapWeek={gapWeek}
      />

      {/* SCOPE BAR */}
      <div className="wd-chart-scope">
        <span>
          {network
            ? "Forecast scope · all 62 warehouses"
            : `Forecast scope · ${warehouse.id} · ${warehouse.label}`}
        </span>
        <button
          type="button"
          className={`nf-btn nf-btn-sm ${network ? "is-on" : ""}`}
          onClick={toggleNetwork}
          aria-pressed={network}
        >
          {network ? "Showing network" : "Show network total"}
        </button>
      </div>

      {/* ROW 1 — forecast + stock gap | inventory */}
      <div className="nf-row nf-row-2-1">
        <div className="nf-stack">
          <ForecastChart
            forecast={forecast}
            network={network}
          />
          <StockDemandChart
            forecast={forecast}
            stock={units}
          />
        </div>

        <InventoryCoverage
          warehouse={warehouse}
          medicine={medicine}
          onMedicineChange={updateMedicine}
          thresholds={thresholdsFor(warehouse.id)}
        />
      </div>

      {/* ROW 2 — three equal cards */}
      <div className="nf-row nf-row-3">
        <DemandHistory
          warehouse={warehouse}
          medicine={medicine}
          warehouses={warehouses}
          network={network}
        />
        <PlanningInsights
          medicine={medicine}
          forecast={forecast}
          days={days}
          gapWeek={gapWeek}
          network={network}
        />
        <ShipmentActivity
          key={warehouse.id}
          warehouse={warehouse}
        />
      </div>

      {toast && (
        <div
          role="status"
          className="wd-toast"
          onClick={() => setToast("")}
        >
          {toast} ×
        </div>
      )}
    </div>
  );
}
