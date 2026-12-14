"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

type PasswordFieldProps = {
  id: string;
  label: string;
  name: string;
  autoComplete: "current-password" | "new-password" | "off";
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  readOnly?: boolean;
  descriptionId?: string;
  invalid?: boolean;
};

export function PasswordField({
  id,
  label,
  name,
  autoComplete,
  value,
  onChange,
  readOnly,
  descriptionId,
  invalid,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <div className="auth-field">
      <label className="auth-label" htmlFor={id}>{label}</label>
      <div className="auth-password-wrap">
        <input
          className="auth-input auth-password-input"
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          required
          value={value}
          onChange={onChange}
          readOnly={readOnly}
          aria-describedby={descriptionId}
          aria-invalid={invalid || undefined}
        />
        <button
          type="button"
          className="auth-password-toggle"
          aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
          aria-controls={id}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
        >
          <Icon size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
