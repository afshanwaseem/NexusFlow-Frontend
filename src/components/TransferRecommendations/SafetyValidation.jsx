
import {
  getSafetyChecks,
  isTransferEligible,
} from "../../utils/transferHelpers";

export default function SafetyValidation({ item }) {
  if (!item) return null;

  const checks = getSafetyChecks(item);
  const eligible = isTransferEligible(item);

  return (
    <section className="tr-panel">
      <div className="tr-panel-heading">
        <div>
          <span className="tr-overline">
            SAFETY GATE
          </span>

          <h2>Safety Validation</h2>
          <p>
            Rules from the network's transfer
            heuristic, checked at the snapshot.
          </p>
        </div>

        <span
          className={`tr-badge ${
            eligible ? "approved" : "rejected"
          }`}
        >
          {eligible ? "ALL CHECKS PASS" : "REVIEW REQUIRED"}
        </span>
      </div>

      <div className="tr-check-list">
        {checks.map(check => (
          <div
            key={check.key}
            className="tr-check"
          >
            <span
              className={`tr-check-icon ${
                check.passed ? "pass" : "fail"
              }`}
            >
              {check.passed ? "✓" : "!"}
            </span>

            <div>
              <strong>{check.title}</strong>
              <p>{check.description}</p>
            </div>

            <span
              className={`tr-check-result ${
                check.passed ? "pass" : "fail"
              }`}
            >
              {check.passed
                ? "Passed"
                : "Not passed"}
            </span>
          </div>
        ))}
      </div>

      <div
        className={`tr-validation-summary ${
          eligible ? "pass" : "fail"
        }`}
      >
        {eligible
          ? "All checks pass. The proposal can go to an authorised approver."
          : item.origin === "manual"
            ? "Manual proposals require independent safety validation before approval."
            : "One or more checks failed, or the proposal is no longer pending. Approval is disabled."}
      </div>
    </section>
  );
}
