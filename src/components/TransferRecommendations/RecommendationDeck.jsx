
import TransferRoute from "./TransferRoute";

import {
  formatQuantity,
} from "../../utils/transferHelpers";

export default function RecommendationDeck({
  items,
  selectedIndex,
  onIndexChange,
}) {
  if (!items.length) {
    return (
      <section className="tr-panel tr-empty">
        <h2>No matching recommendations</h2>
        <p>
          Try changing your search, priority,
          or status filters.
        </p>
      </section>
    );
  }

  const index = Math.min(
    selectedIndex,
    items.length - 1
  );

  const item = items[index];

  const move = direction => {
    onIndexChange(
      (index + direction + items.length) %
        items.length
    );
  };

  return (
    <section className="tr-panel tr-deck">
      <div className="tr-panel-heading">
        <div>
          <span className="tr-overline">
            AI COORDINATION / RECOMMENDATION DECK
          </span>

          <h2>Transfer Recommendation</h2>
          <p>
            Review the proposed warehouse movement.
          </p>
        </div>

        <div className="tr-deck-nav">
          <span>
            {index + 1} / {items.length}
          </span>

          <button
            type="button"
            onClick={() => move(-1)}
            aria-label="Previous recommendation"
          >
            ‹
          </button>

          <button
            type="button"
            onClick={() => move(1)}
            aria-label="Next recommendation"
          >
            ›
          </button>
        </div>
      </div>

      <div
        className="tr-deck-card"
        key={item.id}
      >
        <div className="tr-deck-top">
          <span className="tr-code">
            {item.id}
          </span>

          <div className="tr-badges">
            <span
              className={`tr-badge ${item.priority}`}
            >
              {item.priority.toUpperCase()} PRIORITY
            </span>

            <span
              className={`tr-badge ${item.status}`}
            >
              {item.status.toUpperCase()}
            </span>
          </div>
        </div>

        <TransferRoute item={item} />

        <div className="tr-transfer-details">
          <div>
            <span>MEDICINE</span>
            <strong>{item.medicine}</strong>
          </div>

          <div>
            <span>TRANSFER QUANTITY</span>
            <strong>
              {formatQuantity(item.quantity)}
              <small> units</small>
            </strong>
          </div>

          <div>
            <span>ESTIMATED ARRIVAL</span>
            <strong>
              {item.estimatedArrival}
            </strong>
          </div>
        </div>

        <div className="tr-reason">
          <span className="tr-overline">
            PLANNING RATIONALE
          </span>

          <p>{item.reason}</p>
        </div>

        <div className="tr-deck-bottom">
          <span>
            Forecast: {item.forecastRun}
          </span>
          <span>
            Review: {item.reviewDue}
          </span>
        </div>
      </div>
    </section>
  );
}
