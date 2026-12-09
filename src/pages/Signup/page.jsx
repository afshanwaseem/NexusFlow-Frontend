import { useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Building, Lock, LoaderCircle, Mail, UserRound, Warehouse } from "lucide-react";

import AuthLayout from "../../components/Auth/AuthLayout";
import AuthField from "../../components/Auth/AuthField";
import RoleSelector from "../../components/Auth/RoleSelector";
import PasswordStrength, { passwordScore } from "../../components/Auth/PasswordStrength";
import Select from "../../components/common/Select";
import { useAuth } from "../../context/AuthContext";
import { homePath } from "../../config/roles";
import { NETWORK, REGIONS } from "../../data/overviewData";
import "./Signup.css";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignupPage() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    role: "",
    warehouseId: "",
    name: "",
    email: "",
    organization: "NexusFlow Pharmaceuticals",
    password: "",
    confirm: "",
    agree: false,
  });
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);

  const byRegion = useMemo(
    () =>
      REGIONS.map(region => ({
        region,
        list: NETWORK.warehouses.filter(w => w.province === region),
      })),
    []
  );

  if (user) return <Navigate to={homePath(user.role)} replace />;

  const needsWarehouse = form.role === "Warehouse Administrator";

  const set = (key, value) => {
    setForm(f => ({ ...f, [key]: value }));
    setErrors(e => ({ ...e, [key]: "" }));
    setFailure("");
  };

  const nextStep = e => {
    e.preventDefault();
    const next = {};
    if (!form.role) next.role = "Choose the role you work in.";
    if (needsWarehouse && !form.warehouseId) next.warehouseId = "Choose the warehouse you manage.";
    setErrors(next);
    if (!Object.keys(next).length) setStep(2);
  };

  const submit = async e => {
    e.preventDefault();
    const next = {};
    if (form.name.trim().length < 3) next.name = "Enter your full name.";
    if (!EMAIL.test(form.email)) next.email = "Enter a valid work email.";
    if (passwordScore(form.password) < 3) next.password = "Use at least 8 characters with an uppercase letter and a number.";
    if (form.confirm !== form.password) next.confirm = "Passwords do not match.";
    if (!form.agree) next.agree = "Please accept the acceptable-use policy.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      await signup(form);
      navigate("/login", { replace: true, state: { registered: true, email: form.email } });
    } catch (err) {
      setFailure(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <header className="auth-head">
        <span className="auth-overline">Create account · Step {step} of 2</span>
        <h2>{step === 1 ? "Choose your role" : "Your account details"}</h2>
        <p>
          {step === 1
            ? "Your role decides which NexusFlow screens and actions you can use."
            : `Signing up as ${form.role}${needsWarehouse ? ` · ${form.warehouseId}` : ""}.`}
        </p>
      </header>

      <div className="auth-steps" aria-hidden="true">
        <span className="on" />
        <span className={step === 2 ? "on" : ""} />
      </div>

      {failure && <div className="auth-alert error" role="alert">{failure}</div>}

      {step === 1 ? (
        <form className="auth-form" onSubmit={nextStep} noValidate>
          <RoleSelector value={form.role} onChange={v => set("role", v)} error={errors.role} />

          {needsWarehouse && (
            <div className={`auth-field ${errors.warehouseId ? "has-error" : ""}`}>
              <div className="auth-field-label">
                <label htmlFor="signup-warehouse">Assigned warehouse</label>
              </div>
              <div className="auth-select-wrap">
                <Warehouse size={17} className="auth-input-icon" aria-hidden="true" />
                <Select
                  id="signup-warehouse"
                  value={form.warehouseId}
                  onChange={e => set("warehouseId", e.target.value)}
                  placeholder="Select a warehouse"
                  searchable
                >
                  {byRegion.map(({ region, list }) => (
                    <optgroup key={region} label={region}>
                      {list.map(w => (
                        <option key={w.id} value={w.id}>{`${w.id} · ${w.label}`}</option>
                      ))}
                    </optgroup>
                  ))}
                </Select>
              </div>
              {errors.warehouseId && <small className="auth-field-error" role="alert">{errors.warehouseId}</small>}
            </div>
          )}

          <button type="submit" className="auth-submit">
            Continue <ArrowRight size={17} />
          </button>
        </form>
      ) : (
        <form className="auth-form" onSubmit={submit} noValidate>
          <div className="auth-grid-2">
            <AuthField
              id="signup-name"
              label="Full name"
              icon={UserRound}
              autoComplete="name"
              placeholder="e.g. Afshan Ali"
              value={form.name}
              onChange={e => set("name", e.target.value)}
              error={errors.name}
            />
            <AuthField
              id="signup-org"
              label="Organisation"
              icon={Building}
              autoComplete="organization"
              value={form.organization}
              onChange={e => set("organization", e.target.value)}
            />
          </div>

          <AuthField
            id="signup-email"
            label="Work email"
            icon={Mail}
            type="email"
            autoComplete="email"
            placeholder="name@nexusflow.pk"
            value={form.email}
            onChange={e => set("email", e.target.value)}
            error={errors.email}
          />

          <div className="auth-grid-2">
            <AuthField
              id="signup-password"
              label="Password"
              icon={Lock}
              type="password"
              autoComplete="new-password"
              placeholder="Create a password"
              value={form.password}
              onChange={e => set("password", e.target.value)}
              error={errors.password}
            />
            <AuthField
              id="signup-confirm"
              label="Confirm password"
              icon={Lock}
              type="password"
              autoComplete="new-password"
              placeholder="Repeat password"
              value={form.confirm}
              onChange={e => set("confirm", e.target.value)}
              error={errors.confirm}
            />
          </div>

          <PasswordStrength password={form.password} />

          <label className={`auth-check ${errors.agree ? "has-error" : ""}`}>
            <input type="checkbox" checked={form.agree} onChange={e => set("agree", e.target.checked)} />
            <span>
              I will use NexusFlow only for authorised supply-planning work, and I understand
              that alerts are signals for review, not proof of wrongdoing.
            </span>
          </label>
          {errors.agree && <small className="auth-field-error" role="alert">{errors.agree}</small>}

          <div className="auth-actions">
            <button type="button" className="auth-back" onClick={() => setStep(1)}>
              <ArrowLeft size={16} /> Back
            </button>
            <button type="submit" className="auth-submit" disabled={busy}>
              {busy ? <LoaderCircle size={18} className="auth-spin" /> : <>Create account <ArrowRight size={17} /></>}
            </button>
          </div>
        </form>
      )}

      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
