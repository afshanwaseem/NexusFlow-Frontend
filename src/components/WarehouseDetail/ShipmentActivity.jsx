
import { useState } from "react";

import {
  shipmentPlans,
} from "../../data/warehouseDetailData";

import {
  formatUnits,
} from "../../utils/forecastHelpers";

export default function ShipmentActivity({
  warehouse,
}) {
  const [expanded, setExpanded] = useState(null);

  const shipments =
    shipmentPlans[warehouse.id] || [];

  const inbound = shipments.filter(
    item => item.direction === "IN"
  ).length;

  const outbound = shipments.filter(
    item => item.direction === "OUT"
  ).length;

  return (
    <section className="wd-glass wd-panel">
      <div className="wd-panel-head">
        <div>
          <h2>Incoming & Outgoing</h2>
          <p>
            In transit at the snapshot and recent transfers
          </p>
        </div>

        <span className="wd-caption-pill">
          LIVE PLAN
        </span>
      </div>

      <div className="wd-shipment-summary">
        <div>
          <span className="wd-shipment-arrow incoming">
            ↙
          </span>

          <div>
            INBOUND
            <strong>{inbound} in transit</strong>
          </div>
        </div>

        <div>
          <span className="wd-shipment-arrow outgoing">
            ↗
          </span>

          <div>
            OUTBOUND
            <strong>{outbound} dispatched</strong>
          </div>
        </div>
      </div>

      <div className="wd-shipments">
        {shipments.length ? (
          shipments.map(item => (
            <button
              key={item.id}
              type="button"
              className={`wd-shipment ${
                expanded === item.id ? "expanded" : ""
              }`}
              aria-expanded={expanded === item.id}
              onClick={() =>
                setExpanded(prev =>
                  prev === item.id ? null : item.id
                )
              }
            >
              <span
                className={`wd-shipment-arrow ${
                  item.direction === "IN"
                    ? "incoming"
                    : "outgoing"
                }`}
              >
                {item.direction === "IN" ? "↙" : "↗"}
              </span>

              <span className="wd-shipment-desc">
                <strong>{item.medicine}</strong>

                <small>
                  {formatUnits(item.quantity)} units ·{" "}
                  {item.status}
                </small>

                {expanded === item.id && (
                  <em>
                    {item.id} ·{" "}
                    {item.direction === "IN" ? "from" : "to"}{" "}
                    {item.counterpart}. Planned
                    movement record.
                  </em>
                )}
              </span>

              <span className="wd-shipment-date">
                {item.date}
                <small>
                  {expanded === item.id
                    ? "Hide"
                    : "Details"}
                </small>
              </span>
            </button>
          ))
        ) : (
          <p className="wd-footnote">
            No shipments in transit or recent transfers.
          </p>
        )}
      </div>

      <small className="wd-footnote">
        Inbound dates are announced ETAs (4-day
        manufacturer ETA). Actual arrival is only known
        on receipt.
      </small>
    </section>
  );
}
