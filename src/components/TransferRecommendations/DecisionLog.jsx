
import {
  formatQuantity,
  getWarehouseCity,
} from "../../utils/transferHelpers";

export default function DecisionLog({ entries }) {
  return (
    <section className="tr-panel">
      <div className="tr-panel-heading">
        <div>
          <span className="tr-overline">
            AUDIT TRAIL
          </span>

          <h2>Decision Log</h2>

          <p>
            Recent approvals and rejections
            recorded in this browser.
          </p>
        </div>

        <span className="tr-badge pending">
          {entries.length} RECORDS
        </span>
      </div>

      {!entries.length ? (
        <div className="tr-empty-log">
          <span>◷</span>
          <strong>No decisions recorded yet</strong>
          <p>
            Approve or reject a proposal to
            create the first entry.
          </p>
        </div>
      ) : (
        <div className="tr-log-list">
          {entries.map(entry => (
            <article
              className="tr-log-item"
              key={entry.id}
            >
              <span
                className={`tr-log-icon ${
                  entry.decision
                }`}
              >
                {entry.decision === "approved"
                  ? "✓"
                  : "×"}
              </span>

              <div>
                <div className="tr-log-title">
                  <strong>{entry.transferId}</strong>

                  <span
                    className={`tr-badge ${
                      entry.decision
                    }`}
                  >
                    {entry.decision.toUpperCase()}
                  </span>
                </div>

                <p>
                  {getWarehouseCity(
                    entry.sourceWarehouseId
                  )}
                  {" → "}
                  {getWarehouseCity(
                    entry.destinationWarehouseId
                  )}
                  {" · "}
                  {entry.medicine}
                  {" · "}
                  {formatQuantity(entry.quantity)}
                  {" units"}
                </p>

                {entry.reason && (
                  <p className="tr-log-reason">
                    Reason: {entry.reason}
                  </p>
                )}

                <small>
                  {entry.actor} ·{" "}
                  {new Date(
                    entry.timestamp
                  ).toLocaleString()}
                </small>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
