"use client";

import { Check, GraduationCap, Presentation } from "lucide-react";
import { useId } from "react";
import styles from "./account-audience-picker.module.css";

export type AccountAudience = "student" | "teacher";

const audiences = [
  {
    value: "student",
    label: "Student",
    description: "Explore your next step",
    icon: GraduationCap,
  },
  {
    value: "teacher",
    label: "Teacher",
    description: "Help students discover",
    icon: Presentation,
  },
] as const;

export function AccountAudiencePicker({
  value,
  onChange,
  disabled = false,
}: {
  value: AccountAudience;
  onChange: (value: AccountAudience) => void;
  disabled?: boolean;
}) {
  const id = useId();

  return (
    <fieldset className={styles.picker} disabled={disabled}>
      <legend className={styles.legend}>I am a…</legend>
      <div className={styles.options}>
        {audiences.map((audience) => {
          const Icon = audience.icon;
          const optionId = `${id}-${audience.value}`;

          return (
            <label className={styles.option} key={audience.value}>
              <input
                className={styles.radio}
                type="radio"
                name={`${id}-account-audience`}
                value={audience.value}
                checked={value === audience.value}
                aria-labelledby={`${optionId}-label`}
                aria-describedby={`${optionId}-description`}
                onChange={() => onChange(audience.value)}
              />
              <span className={styles.card}>
                <span className={styles.iconRow}>
                  <span className={styles.icon}>
                    <Icon size={25} strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <span className={styles.check} aria-hidden="true">
                    <Check size={14} strokeWidth={2.5} />
                  </span>
                </span>
                <span className={styles.label} id={`${optionId}-label`}>
                  {audience.label}
                </span>
                <span
                  className={styles.description}
                  id={`${optionId}-description`}
                >
                  {audience.description}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
