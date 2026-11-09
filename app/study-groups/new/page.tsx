import Link from "next/link";
import {Suspense} from "react";
import {getDemoProfile} from "@/lib/demo-profile";
import {StudyFrame} from "@/components/connect/study-frame";
import {CreateStudyGroupForm} from "@/components/connect/study-group-controls";
import styles from "@/components/connect/study-groups.module.css";

async function NewGroup(){const actor=await getDemoProfile();return <StudyFrame><Link href="/study-groups" className={styles.link}>Back to study groups</Link><h1>Create a study group.</h1>{actor?<><p className={styles.intro}>Set a subject, grade range, meeting time, and public place or online option. Your sample grade is {actor.grade_level}.</p><CreateStudyGroupForm grade={actor.grade_level} /></>:<><p className={styles.note}>Choose an eligible sample profile before creating a group. Under-13 profiles require guardian approval and are not created by this demo.</p><Link href="/profile" className={styles.button}>Choose a sample profile</Link></>}</StudyFrame>;}
export default function Page(){return <Suspense fallback={<p className="p-6">Loading group setup…</p>}><NewGroup /></Suspense>;}
