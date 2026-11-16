import styles from "./agreement-body.module.css";

/** Only plain paragraphs and heading markers; never interpret HTML or scripts. */
export function AgreementBody({ title, body }: { title: string; body: string }) {
  return <div className={styles.document}>{body.split(/\r?\n\s*\r?\n/).map((block, index) => {
    const text = block.trim();
    if (!text || text === `# ${title}`) return null;
    if (/^#{1,3}\s+[^\n]+$/.test(text)) {const heading=text.replace(/^#{1,3}\s+/, "");return <h3 id={/calendar/i.test(heading)?"calendar-privacy":undefined} key={index}>{heading}</h3>;}
    return <p key={index}>{text}</p>;
  })}</div>;
}
