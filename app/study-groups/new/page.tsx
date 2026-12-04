import Link from "next/link";
import {Suspense} from "react";
import {getDemoProfile} from "@/lib/demo-profile";
import {StudyFrame} from "@/components/connect/study-frame";
import {CreateStudyGroupForm} from "@/components/connect/study-group-controls";
import styles from "@/components/connect/study-groups.module.css";
import {profileHref} from "@/lib/journey";
import {IS_MAIN_APP_TERMS_DEMO} from "@/lib/main-app-demo";
import {ConnectedGroups} from "@/components/connect/connected-mvp";
import {studyGroupStarter} from "@/lib/study-group-starters";

export const metadata = { title: "Create a study group · ConnectPHL" };

type Query=Promise<{[key:string]:string|string[]|undefined}>;
async function NewGroup({searchParams}:{searchParams:Query}){
 const query=await searchParams,starter=studyGroupStarter(query.template);
 if(!IS_MAIN_APP_TERMS_DEMO)return <ConnectedGroups create starterId={starter?.id}/>;
 const actor=await getDemoProfile(),next=`/study-groups/new${starter?`?template=${starter.id}`:""}`;
 return <StudyFrame><Link href="/study-groups" className={styles.link}>Back to study groups</Link><h1>Create a study group.</h1>{actor?<><p className={styles.intro}>Set a subject, grade range, meeting time, and public place or online option. Your sample grade is {actor.grade_level}.</p><CreateStudyGroupForm grade={actor.grade_level} starter={starter}/></>:<><p className={styles.note}>First, set up a sample Smart Profile. We will return you to this group topic. Student accounts require ages 13–19 and grades 9–12.</p><Link href={profileHref(next)} className={styles.button}>Set up Smart Profile</Link></>}</StudyFrame>;
}
export default function Page({searchParams}:{searchParams:Query}){return <Suspense fallback={<p className="p-6">Loading group setup…</p>}><NewGroup searchParams={searchParams}/></Suspense>;}
