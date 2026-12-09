export const passwordRules = [
  { test: p => p.length >= 8, label: "8+ characters" },
  { test: p => /[A-Z]/.test(p), label: "Uppercase letter" },
  { test: p => /[0-9]/.test(p), label: "Number" },
  { test: p => /[^A-Za-z0-9]/.test(p), label: "Symbol" },
];

export const passwordScore = p => passwordRules.filter(r => r.test(p)).length;

const LABELS = ["Too weak", "Weak", "Fair", "Good", "Strong"];

export default function PasswordStrength({ password }) {
  const score = passwordScore(password);

  return (
    <div className="auth-strength" aria-live="polite">
      <div className="auth-strength-bars">
        {[0, 1, 2, 3].map(i => (
          <span key={i} className={i < score ? `on s${score}` : ""} />
        ))}
      </div>
      <div className="auth-strength-rules">
        <b className={`s${score}`}>{password ? LABELS[score] : "Password strength"}</b>
        {passwordRules.map(r => (
          <span key={r.label} className={r.test(password) ? "ok" : ""}>{r.label}</span>
        ))}
      </div>
    </div>
  );
}
