import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

/* Labelled input with a leading icon, error text and optional show/hide. */
export default function AuthField({
  id,
  label,
  icon: Icon,
  type = "text",
  error,
  hint,
  right,
  ...props
}) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={`auth-field ${error ? "has-error" : ""}`}>
      <div className="auth-field-label">
        <label htmlFor={id}>{label}</label>
        {right}
      </div>

      <div className="auth-input">
        {Icon && <Icon size={17} className="auth-input-icon" aria-hidden="true" />}
        <input
          id={id}
          type={isPassword && show ? "text" : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="auth-input-toggle"
            onClick={() => setShow(v => !v)}
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}
      </div>

      {error ? (
        <small id={`${id}-error`} className="auth-field-error" role="alert">{error}</small>
      ) : hint ? (
        <small id={`${id}-hint`} className="auth-field-hint">{hint}</small>
      ) : null}
    </div>
  );
}
