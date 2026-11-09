import Link from "next/link";
import {Suspense} from "react";
import {notFound} from "next/navigation";
import {getDemoProfile} from "@/lib/demo-profile";
import {canViewGroup,canViewMeeting,loadDemoWorkspace} from "@/lib/demo-groups";
import {StudyFrame} from "@/components/connect/study-frame";
import {StudyGroupAction} from "@/components/connect/study-group-controls";
import {StudyReportForm} from "@/components/connect/study-report-form";
import styles from "@/components/connect/study-groups.module.css";

async function Group({params}:{params:Promise<{id:string}>}){
 const {id}=await params,actor=await getDemoProfile(),workspace=await loadDemoWorkspace();
 const group=workspace.groups.find(g=>g.id===id);if(!group||!canViewGroup(group,actor))notFound();
 const membership=actor?group.members.find(m=>m.userId===actor.user_id&&m.status==="active"):undefined;
 const meetingVisible=canViewMeeting(group,actor),owner=group.createdBy===actor?.user_id;
 return <StudyFrame><Link href="/study-groups" className={styles.link}>Back to study groups</Link><h1>{group.title}</h1><p className={styles.intro}>{group.subject} · Grades {group.gradeMin}–{group.gradeMax}</p><p className={styles.note}>Fictional preview group. {group.moderationStatus==="pending"?"It must be approved in the moderator demo before other sample students can join.":group.moderationStatus==="hidden"?"A sample moderator has hidden this group.":"Use sample identities and fictional meeting details only."}</p>
  <dl className={styles.list}><div><dt>Meeting time</dt><dd>{new Date(group.meetingAt).toLocaleString("en-US",{timeZone:"America/New_York",dateStyle:"full",timeStyle:"short"})} (Philadelphia time)</dd></div><div><dt>Duration</dt><dd>{group.durationMinutes} minutes</dd></div><div><dt>Meeting format</dt><dd>{group.deliveryMode.replace("_"," ")}</dd></div><div><dt>Members</dt><dd>{group.members.filter(m=>m.status==="active").length} of {group.maxMembers}</dd></div><div><dt>Status</dt><dd>{group.status} · {group.moderationStatus}</dd></div></dl>
  <div className={styles.actions}>{!actor?<Link href="/profile" className={styles.button}>Choose a sample profile to join</Link>:membership?<><span className={styles.badge}>{owner?"You own this sample group":"You are a sample group member"}</span>{owner&&group.status==="open"&&<StudyGroupAction action="close" groupId={group.id} label="Close study group" />}{(!owner||group.status==="closed")&&<StudyGroupAction action="leave" groupId={group.id} label="Leave study group" secondary />}</>:group.status==="open"&&group.moderationStatus==="approved"?<StudyGroupAction action="join" groupId={group.id} label="Join study group" />:null}</div>
  <section className={styles.card} aria-label="Private meeting details"><h2>Meeting details</h2>{meetingVisible?<><p>These fictional details are visible to active members and the sample moderator.</p>{group.locationDetails&&<p>{group.locationDetails}</p>}{group.meetingUrl&&<p><a href={group.meetingUrl} target="_blank" rel="noreferrer" className={styles.link}>Open fictional meeting link</a></p>}</>:<p>Join an approved group to see its meeting place or online link. Hidden groups do not expose meeting details to student members.</p>}</section>
  {meetingVisible&&<section className={styles.members} aria-label="Sample group members"><h2>Sample members</h2><ul>{group.members.filter(m=>m.status==="active").map(m=><li key={m.userId}><span>{m.label} · {m.role}</span>{actor&&actor.user_id!==m.userId&&<StudyReportForm targetType="member" targetId={m.userId} groupId={group.id} />}</li>)}</ul></section>}
  {actor&&<StudyReportForm targetType="group" targetId={group.id} />}
 </StudyFrame>;
}
export default function Page(props:{params:Promise<{id:string}>}){return <Suspense fallback={<p className="p-6">Loading study group…</p>}><Group {...props} /></Suspense>;}
