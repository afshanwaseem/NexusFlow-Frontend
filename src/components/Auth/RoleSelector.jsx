import { Building2, ShieldAlert, ChartLine, Settings2, Check } from "lucide-react";
import { ROLE_DEFINITIONS, SCREENS } from "../../config/roles";

const ICONS = {
  warehouse_admin: Building2,
  reviewer: ShieldAlert,
  manager: ChartLine,
  sysadmin: Settings2,
};

/* Role cards for sign-up: shows what each role can open. */
export default function RoleSelector({ value, onChange, error }) {
  return (
    <fieldset className={`auth-roles ${error ? "has-error" : ""}`}>
      <legend>Your role</legend>

      <div className="auth-roles-grid" role="radiogroup">
        {ROLE_DEFINITIONS.map(role => {
          const Icon = ICONS[role.id];
          const active = value === role.name;
          return (
            <label key={role.id} className={`auth-role tone-${role.tone} ${active ? "is-active" : ""}`}>
              <input
                type="radio"
                name="role"
                value={role.name}
                checked={active}
                onChange={() => onChange(role.name)}
              />
              <span className="auth-role-icon"><Icon size={18} /></span>
              <span className="auth-role-copy">
                <strong>{role.name}</strong>
                <small>{role.summary}</small>
                <em>{role.screens.map(s => SCREENS[s].label).join(" · ")}</em>
              </span>
              <span className="auth-role-check" aria-hidden="true"><Check size={13} /></span>
            </label>
          );
        })}
      </div>

      {error && <small className="auth-field-error" role="alert">{error}</small>}
    </fieldset>
  );
}
