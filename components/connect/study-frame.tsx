import Link from "next/link";
import { BrandLogo } from "./entry-layout";
import styles from "./study-groups.module.css";

export function StudyFrame({children}:{children:React.ReactNode}){
 return <div className={styles.page}><div className={styles.frame}>
  <header className={styles.header}><Link href="/home" className={styles.brand} aria-label="ConnectPHL home"><BrandLogo /></Link><nav className={styles.nav} aria-label="Study group navigation"><Link href="/programs?category=education">Back to Education</Link></nav></header>
  <main className={styles.main}>{children}</main>
  <footer className={styles.footer}><Link href="/terms?from=groups" className={styles.link}>Terms &amp; Privacy</Link><Link href="/moderation" className={styles.link}>Moderator demo</Link><span>Fictional groups and reports · browser-local demo</span><span>ConnectPHL</span><span>Built by Tech Nova</span></footer>
 </div></div>;
}
