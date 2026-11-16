import Link from "next/link";
import {Suspense} from "react";
import {getDemoProfile} from "@/lib/demo-profile";
import {StudyFrame} from "@/components/connect/study-frame";
import {CreateStudyGroupForm} from "@/components/connect/study-group-controls";
import styles from "@/components/connect/study-groups.module.css";
import {profileHref} from "@/lib/journey";
import {IS_MAIN_APP_TERMS_DEMO} from "@/lib/main-app-demo";
import {ConnectedGroups} from "@/components/connect/connected-mvp";

async function NewGroup(){const actor=await getDemoProfile();return <StudyFrame><Link href="/study-groups" className={styles.link}>Back to study groups</Link><h1>Create a study group.</h1>{actor?<><p className={styles.intro}>Set a subject, grade range, meeting time, and public place or online option. Your sample grade is {actor.grade_level}.</p><CreateStudyGroupForm grade={actor.grade_level} /></>:<><p className={styles.note}>First, set up a sample Smart Profile so we can check your grade. We’ll bring you back to create your group. Under-13 profiles require guardian approval.</p><Link href={profileHref("/study-groups/new")} className={styles.button}>Set up Smart Profile</Link></>}</StudyFrame>;}
export default function Page(){return <Suspense fallback={<p className="p-6">Loading group setup…</p>}>{IS_MAIN_APP_TERMS_DEMO?<NewGroup />:<ConnectedGroups create />}</Suspense>;}
