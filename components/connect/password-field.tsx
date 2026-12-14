"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export const SIGNUP_PASSWORD_PLACEHOLDER = "Do not enter any private information as your password.";

type PasswordFieldProps = {
  id: string;
  label: string;
  name: string;
  autoComplete: "current-password" | "new-password" | "off";
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  placeholder?: string;
  required?: boolean;
  readOnly?: boolean;
  descriptionId?: string;
  invalid?: boolean;
  labelAction?: React.ReactNode;
};

export function PasswordField({
  id,
  label,
  name,
  autoComplete,
  value,
  onChange,
  placeholder,
  required = true,
  readOnly,
  descriptionId,
  invalid,
  labelAction,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <div className="auth-field">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <label className="auth-label" htmlFor={id}>
          {label}
        </label>
        {labelAction}
      </div>
      <div className="auth-password-wrap">
        <input
          className="auth-input auth-password-input"
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required={required}
          value={value}
          onChange={onChange}
          readOnly={readOnly}
          aria-describedby={descriptionId}
          aria-invalid={invalid || undefined}
        />
        {placeholder && (
          <span className="auth-password-placeholder" aria-hidden="true">{placeholder}</span>
        )}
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
