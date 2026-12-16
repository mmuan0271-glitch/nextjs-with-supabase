"use client";

import { Check, Circle, Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export const SIGNUP_PASSWORD_PLACEHOLDER = "Do not enter any private information as your password.";
export const SIGNUP_PASSWORD_REQUIREMENTS_ERROR = "Meet all three password requirements to continue.";

const signupPasswordRequirements = [
  { label: "At least 8 characters", met: (password: string) => Array.from(password).length >= 8 },
  { label: "At least one capital letter", met: (password: string) => /\p{Lu}/u.test(password) },
  { label: "At least one special character", met: (password: string) => /[\p{P}\p{S}]/u.test(password) },
];

export function meetsSignupPasswordRequirements(password: string) {
  return signupPasswordRequirements.every((requirement) => requirement.met(password));
}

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
  showSignupRequirements?: boolean;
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
  showSignupRequirements,
  labelAction,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  const requirementsId = showSignupRequirements ? `${id}-requirements` : undefined;
  const describedBy = [requirementsId, descriptionId].filter(Boolean).join(" ") || undefined;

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
          aria-describedby={describedBy}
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
      {requirementsId && (
        <ul id={requirementsId} className="auth-password-requirements" aria-label="Password requirements" role="list">
          {signupPasswordRequirements.map((requirement) => {
            const met = requirement.met(value);
            const StatusIcon = met ? Check : Circle;

            return (
              <li key={requirement.label} data-met={met}>
                <StatusIcon size={15} aria-hidden="true" />
                <span><span className="sr-only">{met ? "Met: " : "Not met: "}</span>{requirement.label}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
