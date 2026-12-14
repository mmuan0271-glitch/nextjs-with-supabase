"use client";

import { X } from "lucide-react";
import { useId, useRef, type ReactNode } from "react";
import styles from "./auth-dialog.module.css";

export function AuthDialog({ title, trigger, triggerClassName, onClose, children }: {
  title: string;
  trigger: string;
  triggerClassName: string;
  onClose?: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return <>
    <button type="button" className={triggerClassName} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
      {trigger}
    </button>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby={titleId} onClose={onClose}>
      <header className={styles.header}>
        <h2 id={titleId}>{title}</h2>
        <button type="button" className={styles.close} aria-label="Close" onClick={() => dialog.current?.close()}>
          <X size={20} aria-hidden="true" />
        </button>
      </header>
      <div className={styles.content}>{children}</div>
    </dialog>
  </>;
}
