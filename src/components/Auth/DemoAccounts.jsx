import { DEMO_ACCOUNTS } from "../../context/AuthContext";
import { getRole } from "../../config/roles";

/* One-click sign-in buttons, one per role, for presentations and testing. */
export default function DemoAccounts({ onPick, disabled }) {
  return (
    <div className="auth-demo">
      <div className="auth-divider"><span>Quick sign-in by role</span></div>
      <div className="auth-demo-grid">
        {DEMO_ACCOUNTS.map(a => {
          const role = getRole(a.role);
          return (
            <button
              key={a.email}
              type="button"
              className={`auth-demo-btn tone-${role.tone}`}
              onClick={() => onPick(a)}
              disabled={disabled}
            >
              <span className="auth-demo-avatar">{a.name.split(" ").map(n => n[0]).join("")}</span>
              <span>
                <strong>{role.short}</strong>
                <small>{a.email}</small>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
