import { Check, Minus } from "lucide-react";
import Select from "../common/Select";
import { useAuth } from "../../context/AuthContext";
import { ACTIONS, ROLE_DEFINITIONS, ROLE_NAMES, SCREENS, scopeLabel } from "../../config/roles";

const ACTION_LABELS = {
  [ACTIONS.TRANSFER_CREATE]: "Create transfer proposals",
  [ACTIONS.TRANSFER_DECIDE]: "Approve / reject transfers",
  [ACTIONS.FORECAST_EXPORT]: "Export forecasts",
  [ACTIONS.THRESHOLDS_EDIT]: "Set safety-stock thresholds",
  [ACTIONS.ALERT_REVIEW]: "Review hoarding alerts",
  [ACTIONS.REPORT_EXPORT]: "Export reports",
  [ACTIONS.PRODUCTION_REVIEW]: "Approve / reject production drafts",
  [ACTIONS.CONFIG_EDIT]: "Change system configuration",
  [ACTIONS.USERS_MANAGE]: "Manage users and roles",
};

function Mark({ on }) {
  return on ? (
    <span className="config-mark on" aria-label="Allowed"><Check size={14} /></span>
  ) : (
    <span className="config-mark" aria-label="Not allowed"><Minus size={14} /></span>
  );
}

function UserAccessSettings() {
  const { users, user: me, updateUser, can } = useAuth();
  const manage = can(ACTIONS.USERS_MANAGE);

  return (
    <div className="config-section-content">
      <div className="config-section-heading">
        <div>
          <h2>User & Access Control</h2>
          <p>Registered accounts, their roles, and what each role can open and do.</p>
        </div>
        <span className="config-count-label">{users.length} users</span>
      </div>

      <div className="config-card">
        <div className="config-card-heading">
          <div>
            <h3>Registered users</h3>
            <p>Accounts created through sign-up appear here. Changes apply on the user's next sign-in.</p>
          </div>
        </div>

        <div className="config-table-wrapper">
          <table className="config-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Warehouse scope</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>
                    <div className="config-user-name">
                      <span className="config-avatar">{u.name.charAt(0)}</span>
                      <div>
                        <strong>{u.name}{u.id === me?.id ? " (you)" : ""}</strong>
                        <small>{u.email}</small>
                      </div>
                    </div>
                  </td>
                  <td className="config-cell-select">
                    <Select
                      size="sm"
                      value={u.role}
                      disabled={!manage || u.id === me?.id}
                      aria-label={`Role for ${u.name}`}
                      onChange={e => updateUser(u.id, { role: e.target.value })}
                    >
                      {ROLE_NAMES.map(r => <option key={r} value={r}>{r}</option>)}
                    </Select>
                  </td>
                  <td>{u.role === "Warehouse Administrator" ? scopeLabel(u) : "—"}</td>
                  <td>
                    <button
                      type="button"
                      className={`config-status ${u.status === "Active" ? "config-status-active" : "config-status-demo"}`}
                      disabled={!manage || u.id === me?.id}
                      onClick={() => updateUser(u.id, { status: u.status === "Active" ? "Suspended" : "Active" })}
                      title={manage && u.id !== me?.id ? "Click to change status" : undefined}
                    >
                      {u.status}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="config-card">
        <div className="config-card-heading">
          <div>
            <h3>Role permissions</h3>
            <p>Defined in one place (src/config/roles.js) and enforced on every screen.</p>
          </div>
        </div>

        <div className="config-table-wrapper">
          <table className="config-table config-matrix">
            <thead>
              <tr>
                <th>Screen / action</th>
                {ROLE_DEFINITIONS.map(r => <th key={r.id}>{r.short}</th>)}
              </tr>
            </thead>
            <tbody>
              {Object.entries(SCREENS).map(([key, s]) => (
                <tr key={key}>
                  <td>{s.label}</td>
                  {ROLE_DEFINITIONS.map(r => <td key={r.id}><Mark on={r.screens.includes(key)} /></td>)}
                </tr>
              ))}
              {Object.values(ACTIONS).map(a => (
                <tr key={a} className="config-matrix-action">
                  <td>{ACTION_LABELS[a]}</td>
                  {ROLE_DEFINITIONS.map(r => <td key={r.id}><Mark on={r.actions.includes(a)} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default UserAccessSettings;
