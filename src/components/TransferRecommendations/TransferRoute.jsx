
import {
  getWarehouseCity,
  getWarehouseName,
} from "../../utils/transferHelpers";

export default function TransferRoute({ item }) {
  if (!item) return null;

  const source = item.sourceWarehouseId;
  const destination = item.destinationWarehouseId;

  return (
    <div className="tr-route">
      <div className="tr-route-place">
        <span className="tr-overline">SOURCE</span>

        <strong>
          {getWarehouseCity(source)}
        </strong>

        <small>{source}</small>

        <span className="tr-route-name">
          {getWarehouseName(source)}
        </span>
      </div>

      <div className="tr-route-animation">
        <svg
          viewBox="0 0 250 90"
          role="img"
          aria-label="Proposed transfer route"
        >
          <defs>
            <linearGradient
              id="tr-route-gradient"
              x1="0"
              x2="1"
            >
              <stop
                offset="0"
                stopColor="#4F7CFF"
              />
              <stop
                offset="1"
                stopColor="#22D3EE"
              />
            </linearGradient>
          </defs>

          <path
            d="M18 48 C78 8 165 88 232 48"
            className="tr-route-track"
          />

          <path
            d="M18 48 C78 8 165 88 232 48"
            className="tr-route-moving"
          />

          <circle
            cx="18"
            cy="48"
            r="7"
            fill="#4F7CFF"
          />

          <circle
            cx="232"
            cy="48"
            r="7"
            fill="#8B5CF6"
          />

          <path
            d="M221 40 L233 48 L221 56"
            stroke="#22D3EE"
            strokeWidth="2"
            fill="none"
          />
        </svg>

        <span>{item.distanceKm ? `${item.distanceKm} KM · ${item.leadDays} DAY${item.leadDays > 1 ? "S" : ""} · COST ${Math.round(item.transportCost || 0).toLocaleString("en-US")}` : "PROPOSED STOCK MOVEMENT"}</span>
      </div>

      <div className="tr-route-place destination">
        <span className="tr-overline">
          DESTINATION
        </span>

        <strong>
          {getWarehouseCity(destination)}
        </strong>

        <small>{destination}</small>

        <span className="tr-route-name">
          {getWarehouseName(destination)}
        </span>
      </div>
    </div>
  );
}
