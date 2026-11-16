import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "./entry-layout";
import styles from "./recovery-screen.module.css";

export function RecoveryScreen({ title, message, children }: { title: string; message: string; children?: ReactNode }) {
  return <main className={styles.page}><div className={styles.card}>
    <Link href="/home" className={styles.brand} aria-label="ConnectPHL home"><BrandLogo /></Link>
    <h1>{title}</h1><p>{message}</p>
    <div className={styles.actions}>{children}<Link href="/home">Choose a category</Link><Link href="/programs?category=education">Explore programs</Link></div>
  </div></main>;
}
