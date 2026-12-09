import Link from "next/link";
import {Suspense} from "react";
import {getDemoProfile} from "@/lib/demo-profile";
import {canViewGroup,loadDemoWorkspace} from "@/lib/demo-groups";
import {StudyFrame} from "@/components/connect/study-frame";
import styles from "@/components/connect/study-groups.module.css";
import {profileHref} from "@/lib/journey";
import {IS_MAIN_APP_TERMS_DEMO} from "@/lib/main-app-demo";
import {ConnectedGroups} from "@/components/connect/connected-mvp";

import { StudyGroupGuide } from "@/components/connect/study-group-guide";
import {StudyGroupStarters} from "@/components/connect/study-group-starters";

export const metadata = { title: "Study groups · ConnectPHL" };

async function Groups(){
 if(!IS_MAIN_APP_TERMS_DEMO)return <ConnectedGroups />;
 const actor=await getDemoProfile(),workspace=await loadDemoWorkspace();
 const groups=workspace.groups.filter(g=>canViewGroup(g,actor));
 return <StudyFrame><h1>Learn better, together.</h1><p className={styles.intro}>Create a sample study group or join one that fits your grade. Browse safe summaries first; meeting details are limited to active members.</p>
  <p className={styles.note}>These groups are fictional. Changes belong to this browser’s preview workspace for up to one hour and are not shared with real students. Choose sample profiles to try different roles.</p>
  {!actor && <StudyGroupGuide sample />}
  <div className={styles.actions}><Link href={actor?"/study-groups/new":profileHref("/study-groups/new")} className={styles.button}>{actor?"Create a study group":"Set up a profile to create a group"}</Link><Link href={actor?profileHref("/study-groups"):"/programs?category=education"} className={styles.link}>{actor?`Using ${actor.label}`:"Browse Education programs as a guest"}</Link></div>
  {groups.length?<div className={styles.grid}>{groups.map(g=><article className={styles.card} key={g.id}><span className={styles.badge}>{g.moderationStatus==="pending"?"Awaiting sample moderator review":g.status==="closed"?"Closed":"Sample study group"}</span><h2>{g.title}</h2><p>{g.subject} · Grades {g.gradeMin}–{g.gradeMax}</p><p>{g.durationMinutes} minutes · {g.deliveryMode.replace("_"," ")} · {g.members.filter(m=>m.status==="active").length}/{g.maxMembers} members</p><p>Meeting: {new Date(g.meetingAt).toLocaleString("en-US",{timeZone:"America/New_York",dateStyle:"medium",timeStyle:"short"})} (Philadelphia time)</p><Link href={`/study-groups/${g.id}`} className={styles.link}>View study group</Link></article>)}</div>:<p className={styles.empty}>No sample study groups match this profile yet. Try another sample profile or create a group.</p>}
  <StudyGroupStarters/>
 </StudyFrame>;
}
export default function Page(){return <Suspense fallback={<p className="p-6" role="status">Loading study groups…</p>}><Groups /></Suspense>;}
