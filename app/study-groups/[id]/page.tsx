import Link from "next/link";
import {Suspense} from "react";
import {notFound} from "next/navigation";
import {getDemoProfile} from "@/lib/demo-profile";
import {canViewGroup,canViewMeeting,loadDemoWorkspace} from "@/lib/demo-groups";
import {StudyFrame} from "@/components/connect/study-frame";
import {StudyGroupAction} from "@/components/connect/study-group-controls";
import {StudyReportForm} from "@/components/connect/study-report-form";
import styles from "@/components/connect/study-groups.module.css";
import {profileHref} from "@/lib/journey";
import {IS_MAIN_APP_TERMS_DEMO} from "@/lib/main-app-demo";
import {ConnectedGroups} from "@/components/connect/connected-mvp";

export const metadata = { title: "Study group details · ConnectPHL" };

async function Group({params}:{params:Promise<{id:string}>}){
 if(!IS_MAIN_APP_TERMS_DEMO)return <ConnectedGroups id={(await params).id} />;
 const {id}=await params,actor=await getDemoProfile(),workspace=await loadDemoWorkspace();
 const group=workspace.groups.find(g=>g.id===id);if(!group||!canViewGroup(group,actor))notFound();
 const membership=actor?group.members.find(m=>m.userId===actor.user_id&&m.status==="active"):undefined;
 const meetingVisible=canViewMeeting(group,actor),owner=group.createdBy===actor?.user_id;
 const full=group.members.filter(m=>m.status==="active").length>=group.maxMembers;
 const removed=actor&&group.members.some(m=>m.userId===actor.user_id&&m.status==="removed");
 const wrongGrade=actor&&(actor.grade_level<group.gradeMin||actor.grade_level>group.gradeMax);
 const joinable=group.status==="open"&&group.moderationStatus==="approved"&&Date.parse(group.meetingAt)>Date.now();
 return <StudyFrame><Link href="/study-groups" className={styles.link}>Back to study groups</Link><h1>{group.title}</h1><p className={styles.intro}>{group.subject} · Grades {group.gradeMin}–{group.gradeMax}</p><p className={styles.note}>Fictional preview group. {group.moderationStatus==="pending"?"It must be approved in the moderator demo before other sample students can join.":group.moderationStatus==="hidden"?"A sample moderator has hidden this group.":"Use sample identities and fictional meeting details only."}</p>
  <dl className={styles.list}><div><dt>Meeting time</dt><dd>{new Date(group.meetingAt).toLocaleString("en-US",{timeZone:"America/New_York",dateStyle:"full",timeStyle:"short"})} (Philadelphia time)</dd></div><div><dt>Duration</dt><dd>{group.durationMinutes} minutes</dd></div><div><dt>Meeting format</dt><dd>{group.deliveryMode.replace("_"," ")}</dd></div><div><dt>Members</dt><dd>{group.members.filter(m=>m.status==="active").length} of {group.maxMembers}</dd></div><div><dt>Status</dt><dd>{group.status} · {group.moderationStatus}</dd></div></dl>
  <div className={styles.actions}>{membership?<><span className={styles.badge}>{owner?"You own this sample group":"You’re in! Your sample membership is active."}</span>{owner&&group.status==="open"&&<StudyGroupAction action="close" groupId={group.id} label="Close study group" />}{(!owner||group.status==="closed")&&<StudyGroupAction action="leave" groupId={group.id} label="Leave study group" secondary />}</>:!joinable?<p className={styles.note}>This group is not accepting new members. <Link href="/study-groups" className={styles.link}>Find another study group</Link>.</p>:full?<p className={styles.note}>This group is full. <Link href="/study-groups" className={styles.link}>Find another study group</Link>.</p>:removed?<p className={styles.note}>A moderator removed this sample membership. <Link href="/study-groups" className={styles.link}>Explore other groups</Link>.</p>:wrongGrade?<p className={styles.note}>This group is outside your sample grade range. <Link href={profileHref(`/study-groups/${group.id}`,true)} className={styles.link}>Review your sample profile</Link>.</p>:!actor?<Link href={profileHref(`/study-groups/${group.id}`)} className={styles.button}>Set up a profile to join</Link>:<StudyGroupAction action="join" groupId={group.id} label="Join study group" />}</div>
  <section className={styles.card} aria-label="Private meeting details"><h2>Meeting details</h2>{meetingVisible?<><p>These fictional details are visible to active members and the sample moderator.</p>{group.locationDetails&&<p>{group.locationDetails}</p>}{group.meetingUrl&&<p><a href={group.meetingUrl} target="_blank" rel="noreferrer" className={styles.link}>Open fictional meeting link</a></p>}</>:<p>Join an approved group to see its meeting place or online link. Hidden groups do not expose meeting details to student members.</p>}</section>
  {meetingVisible&&<section className={styles.members} aria-label="Sample group members"><h2>Sample members</h2><ul>{group.members.filter(m=>m.status==="active").map(m=><li key={m.userId}><span>{m.label} · {m.role}</span>{actor&&actor.user_id!==m.userId&&<StudyReportForm targetType="member" targetId={m.userId} groupId={group.id} />}</li>)}</ul></section>}
  <nav className={styles.actions} aria-label="Keep exploring"><Link href="/study-groups" className={styles.link}>Explore study groups</Link><Link href="/programs?category=education" className={styles.link}>Explore Education programs</Link><Link href="/planner" className={styles.link}>Plan my week</Link></nav>
  {actor&&<StudyReportForm targetType="group" targetId={group.id} />}
 </StudyFrame>;
}
export default function Page(props:{params:Promise<{id:string}>}){return <Suspense fallback={<p className="p-6">Loading study group…</p>}><Group {...props} /></Suspense>;}
