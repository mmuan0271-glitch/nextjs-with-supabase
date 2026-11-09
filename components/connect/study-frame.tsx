import Link from "next/link";
import { BrandLogo } from "./entry-layout";
import styles from "./study-groups.module.css";

export function StudyFrame({children}:{children:React.ReactNode}){
 return <div className={styles.page}><div className={styles.frame}>
  <header className={styles.header}><Link href="/home" className={styles.brand} aria-label="ConnectPHL home"><BrandLogo /></Link><nav className={styles.nav} aria-label="Study group navigation"><Link href="/home">Home</Link><Link href="/programs?category=education">Education programs</Link><Link href="/study-groups">Study groups</Link><Link href="/profile">Sample profile</Link><Link href="/moderation">Moderator demo</Link></nav></header>
  <main className={styles.main}>{children}</main>
  <footer className={styles.footer}><Link href="/terms" className={styles.link}>Terms &amp; Privacy</Link><span>Fictional groups and reports · browser-local demo</span><span>Tech Nova · ConnectPHL</span></footer>
 </div></div>;
}
