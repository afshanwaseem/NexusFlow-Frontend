import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Lock, Mail, LoaderCircle } from "lucide-react";

import AuthLayout from "../../components/Auth/AuthLayout";
import AuthField from "../../components/Auth/AuthField";
import DemoAccounts from "../../components/Auth/DemoAccounts";
import { useAuth } from "../../context/AuthContext";
import { canAccess, homePath, screenForPath } from "../../config/roles";
import "./Login.css";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: location.state?.email || "",
    password: "",
    remember: true,
  });
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={homePath(user.role)} replace />;

  const goTo = signedIn => {
    const from = location.state?.from;
    const screen = from && screenForPath(from);
    navigate(screen && canAccess(signedIn.role, screen) ? from : homePath(signedIn.role), { replace: true });
  };

  const set = (key, value) => {
    setForm(f => ({ ...f, [key]: value }));
    setErrors(e => ({ ...e, [key]: "" }));
    setFailure("");
  };

  const submit = async e => {
    e.preventDefault();
    const next = {};
    if (!EMAIL.test(form.email)) next.email = "Enter a valid email address.";
    if (!form.password) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      goTo(await login(form));
    } catch (err) {
      setFailure(err.message);
    } finally {
      setBusy(false);
    }
  };

  const quick = async account => {
    setBusy(true);
    setFailure("");
    try {
      goTo(await login({ email: account.email, password: account.password, remember: false }));
    } catch (err) {
      setFailure(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <header className="auth-head">
        <span className="auth-overline">Welcome back</span>
        <h2>Sign in to NexusFlow</h2>
        <p>Use your work email. You'll land on the screens your role can access.</p>
      </header>

      {location.state?.registered && (
        <div className="auth-alert success" role="status">
          Account created. Sign in with your new password.
        </div>
      )}

      {failure && (
        <div className="auth-alert error" role="alert">
          {failure}
        </div>
      )}

      <form className="auth-form" onSubmit={submit} noValidate>
        <AuthField
          id="login-email"
          label="Work email"
          icon={Mail}
          type="email"
          autoComplete="email"
          placeholder="name@nexusflow.pk"
          value={form.email}
          onChange={e => set("email", e.target.value)}
          error={errors.email}
        />

        <AuthField
          id="login-password"
          label="Password"
          icon={Lock}
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={form.password}
          onChange={e => set("password", e.target.value)}
          error={errors.password}
        />

        <div className="auth-row">
          <label className="auth-check">
            <input
              type="checkbox"
              checked={form.remember}
              onChange={e => set("remember", e.target.checked)}
            />
            <span>Keep me signed in</span>
          </label>
          <span className="auth-muted">Forgot password? Contact your administrator.</span>
        </div>

        <button type="submit" className="auth-submit" disabled={busy}>
          {busy ? <LoaderCircle size={18} className="auth-spin" /> : <>Sign in <ArrowRight size={17} /></>}
        </button>
      </form>

      <DemoAccounts onPick={quick} disabled={busy} />

      <p className="auth-switch">
        New to NexusFlow? <Link to="/signup">Create an account</Link>
      </p>
    </AuthLayout>
  );
}
