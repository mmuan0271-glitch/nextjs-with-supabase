"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import styles from "./study-groups.module.css";
import {previewRequest} from "@/lib/preview-request";
import type {StudyGroupStarter} from "@/lib/study-group-starters";
import { STUDENT_ELIGIBILITY, STUDENT_GRADES } from "@/lib/auth/student-eligibility";

export function StudyGroupAction({action,groupId,label,secondary=false}:{action:"join"|"leave"|"close";groupId:string;label:string;secondary?:boolean}){
 const router=useRouter(),[busy,setBusy]=useState(false),[error,setError]=useState("");
 return <div><button type="button" className={`${styles.button} ${secondary?styles.secondary:""}`} disabled={busy} onClick={async()=>{
  setBusy(true);setError("");try{const {response,result}=await previewRequest("/api/demo/groups",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,groupId})});if(!response.ok)throw new Error(result.error||"Please try again.");router.refresh();}catch(e){setError(e instanceof Error?e.message:"Please try again.");}finally{setBusy(false);}
 }}>{busy?"Updating…":label}</button>{error&&<p className={styles.error} role="alert">{error}</p>}</div>;
}

export function CreateStudyGroupForm({grade,starter}:{grade:number;starter?:StudyGroupStarter}){
 const router=useRouter(),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const [mode,setMode]=useState("online");
 return <form className={styles.form} method="post" onSubmit={async event=>{
  event.preventDefault();if(busy)return;setBusy(true);setError("");
  const startedAt=window.location.pathname+window.location.search;
  const data=new FormData(event.currentTarget);const localTime=String(data.get("meetingAt"));
  try{const date=new Date(localTime);if(Number.isNaN(date.valueOf()))throw new Error("Choose a future meeting time.");
   const body={action:"create",title:data.get("title"),subject:data.get("subject"),gradeMin:Number(data.get("gradeMin")),gradeMax:Number(data.get("gradeMax")),meetingAt:date.toISOString(),durationMinutes:Number(data.get("durationMinutes")),deliveryMode:data.get("deliveryMode"),maxMembers:Number(data.get("maxMembers")),locationDetails:data.get("locationDetails"),meetingUrl:data.get("meetingUrl")};
   const {response,result}=await previewRequest("/api/demo/groups",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});if(!response.ok)throw new Error(result.error||"The sample group could not be created.");if(!result.groupId||!/^[a-zA-Z0-9-]{1,80}$/.test(result.groupId))throw new Error("We couldn’t confirm the saved group. Check the study group list before trying again.");if(window.location.pathname+window.location.search===startedAt)router.push(`/study-groups/${result.groupId}`);router.refresh();
  }catch(e){setError(e instanceof Error?e.message:"Please try again.");}finally{setBusy(false);}
 }}>
  <p className={styles.note}>Use fictional details only. Do not enter a student’s home address, school, personal email, or a real private meeting link. New groups wait for sample moderator approval.</p>
  <div className={styles.field}><label htmlFor="group-title">Group title</label><input id="group-title" name="title" required minLength={3} maxLength={80} defaultValue={starter?.title??"Sample algebra practice"} /></div>
  <div className={styles.field}><label htmlFor="group-subject">Subject</label><input id="group-subject" name="subject" required minLength={2} maxLength={60} defaultValue={starter?.subject??"Math"} /></div>
  <div className={styles.fields}>
    <div className={styles.field}>
      <label htmlFor="group-grade-min">Minimum grade</label>
      <select id="group-grade-min" name="gradeMin" required defaultValue={Math.max(STUDENT_ELIGIBILITY.minGrade, grade - 1)}>
        {STUDENT_GRADES.map(value => <option key={value} value={value}>Grade {value}</option>)}
      </select>
    </div>
    <div className={styles.field}>
      <label htmlFor="group-grade-max">Maximum grade</label>
      <select id="group-grade-max" name="gradeMax" required defaultValue={Math.min(STUDENT_ELIGIBILITY.maxGrade, grade + 1)}>
        {STUDENT_GRADES.map(value => <option key={value} value={value}>Grade {value}</option>)}
      </select>
    </div>
  </div>
  <div className={styles.field}><label htmlFor="group-time">Meeting time (your device timezone)</label><input id="group-time" name="meetingAt" type="datetime-local" required /></div>
  <div className={styles.fields}><div className={styles.field}><label htmlFor="group-duration">Duration in minutes</label><input id="group-duration" name="durationMinutes" type="number" required min={15} max={240} defaultValue={60} /></div><div className={styles.field}><label htmlFor="group-capacity">Maximum members</label><input id="group-capacity" name="maxMembers" type="number" required min={2} max={8} defaultValue={4} /></div></div>
  <div className={styles.field}><label htmlFor="group-mode">How will you meet?</label><select id="group-mode" name="deliveryMode" value={mode} onChange={e=>setMode(e.target.value)}><option value="online">Online</option><option value="in_person">In person</option><option value="hybrid">Hybrid</option></select></div>
  {mode!=="online"&&<div className={styles.field}><label htmlFor="group-location">Fictional public meeting place</label><input id="group-location" name="locationDetails" required minLength={3} maxLength={220} defaultValue="Sample public library study room" /></div>}
  {mode!=="in_person"&&<div className={styles.field}><label htmlFor="group-link">Fictional HTTPS meeting link</label><input id="group-link" name="meetingUrl" type="url" required maxLength={220} defaultValue="https://example.org/sample-study-room" /></div>}
  {error&&<p className={styles.error} role="alert">{error}</p>}
  <button type="submit" className={styles.button} disabled={busy}>{busy?"Creating sample group…":"Create sample study group"}</button>
 </form>;
}
