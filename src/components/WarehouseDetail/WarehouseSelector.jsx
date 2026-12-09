
import { MEDICINES, REGIONS } from "../../data/overviewData";
import Select from "../common/Select";

export default function WarehouseSelector({
  city,
  onCityChange,
  warehouseId,
  onWarehouseChange,
  medicine,
  onMedicineChange,
  warehouses,
}) {
  const cities = [
    ...new Set(warehouses.map(w => w.city)),
  ];

  const cityWarehouses = warehouses.filter(
    w => w.city === city
  );

  return (
    <section
      className="wd-glass wd-selector"
      aria-label="Warehouse and medicine selection"
    >
      <label className="wd-city-select">
        <span>CITY</span>

        <Select
          value={city}
          onChange={e => onCityChange(e.target.value)}
        >
          {REGIONS.map(region => (
            <optgroup key={region} label={region}>
              {cities
                .filter(name =>
                  warehouses.some(
                    w => w.city === name && w.province === region
                  )
                )
                .sort()
                .map(name => (
                  <option key={name} value={name}>
                    {name} (
                    {warehouses.filter(w => w.city === name).length})
                  </option>
                ))}
            </optgroup>
          ))}
        </Select>
      </label>

      <div
        className="wd-warehouse-tabs"
        role="group"
        aria-label="Select warehouse"
      >
        {cityWarehouses.map(w => (
          <button
            key={w.id}
            type="button"
            title={w.label}
            aria-pressed={warehouseId === w.id}
            className={`wd-warehouse-tab ${
              warehouseId === w.id ? "active" : ""
            }`}
            onClick={() => onWarehouseChange(w.id)}
          >
            <strong>{w.id}</strong>
            <span>{w.label}</span>
          </button>
        ))}
      </div>

      <div
        className="wd-medicine-tabs"
        role="group"
        aria-label="Select medicine"
      >
        {MEDICINES.map(m => (
          <button
            key={m}
            type="button"
            aria-pressed={medicine === m}
            className={medicine === m ? "active" : ""}
            onClick={() => onMedicineChange(m)}
          >
            {m}
          </button>
        ))}
      </div>
    </section>
  );
}
