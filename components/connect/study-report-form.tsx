"use client";
import {useId,useState} from "react";
import {useRouter} from "next/navigation";
import styles from "./study-groups.module.css";
import {previewRequest} from "@/lib/preview-request";

export function StudyReportForm({targetType,targetId,groupId}:{targetType:"group"|"member"|"program";targetId:string;groupId?:string}){
 const formId=useId();
 const router=useRouter(),[busy,setBusy]=useState(false),[error,setError]=useState(""),[sent,setSent]=useState(false);
 return <details className={styles.report}><summary>Report this {targetType}</summary>
  {sent?<p className={styles.success} role="status">Sample report sent for moderator review. Reporting does not automatically hide the content.</p>:<form className={styles.form} method="post" onSubmit={async event=>{
   event.preventDefault();if(busy)return;setBusy(true);setError("");const data=new FormData(event.currentTarget);
   try{const {response,result}=await previewRequest("/api/demo/reports",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"submit",targetType,targetId,groupId,reason:data.get("reason"),details:data.get("details")})});if(!response.ok)throw new Error(result.error||"The sample report could not be sent.");setSent(true);router.refresh();}catch(e){setError(e instanceof Error?e.message:"Please try again.");}finally{setBusy(false);}
  }}>
   <p className={styles.intro}>Use fictional details for this preview. The queue is limited to this browser’s demo workspace.</p>
   <div className={styles.field}><label htmlFor={`${formId}-reason`}>Reason</label><select id={`${formId}-reason`} name="reason" required><option value="inappropriate_content">Inappropriate content</option><option value="harassment">Harassment</option><option value="safety">Safety concern</option><option value="incorrect_information">Incorrect information</option><option value="other">Other</option></select></div>
   <div className={styles.field}><label htmlFor={`${formId}-details`}>Fictional report details</label><textarea id={`${formId}-details`} name="details" maxLength={300} placeholder="Describe the sample concern without personal information." /></div>
   {error&&<p className={styles.error} role="alert">{error}</p>}
   <button type="submit" className={styles.button} disabled={busy}>{busy?"Sending sample report…":"Send sample report"}</button>
  </form>}
 </details>;
}
