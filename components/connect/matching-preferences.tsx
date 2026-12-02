"use client";

import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {EMPTY_PREFERENCES,INTERESTS,MATCHING_GOALS,preferencesFromForm,type MatchingPreferences} from "@/lib/matching";
import {previewRequest} from "@/lib/preview-request";
import {ConnectedForm,type ConnectedAction} from "./connected-forms";

function Fields({preferences,agreementId}:{preferences:MatchingPreferences;agreementId?:string}){
 return <>
  <fieldset className="grid gap-3"><legend className="mb-3 text-sm font-bold">What interests you?</legend><div className="grid gap-3 sm:grid-cols-2">{INTERESTS.map(interest=><label key={interest.id} className="flex items-center gap-3 rounded-xl border border-[#bec7cf] bg-white p-3 text-sm"><input className="h-4 w-4" name="interestIds" type="checkbox" value={interest.id} defaultChecked={preferences.interestIds.includes(interest.id)}/>{interest.name}</label>)}</div></fieldset>
  <label className="grid gap-2 text-sm font-bold">My main goal<select className="rounded-xl border border-[#bec7cf] bg-white p-3 font-normal" name="goal" defaultValue={preferences.goal??""}><option value="">Choose later</option>{MATCHING_GOALS.map(goal=><option value={goal.id} key={goal.id}>{goal.name}</option>)}</select></label>
  <label className="grid gap-2 text-sm font-bold">GPA (optional)<input className="rounded-xl border border-[#bec7cf] bg-white p-3 font-normal" name="gpa" type="number" min={0} max={4} step="0.01" defaultValue={preferences.gpa??""}/><span className="text-xs font-normal leading-5">Only add GPA if you want to match programs that require it. Leave it blank to skip.</span></label>
  {agreementId&&<input name="agreementId" type="hidden" value={agreementId}/>}
  <label className="flex items-start gap-3 text-sm leading-6"><input className="mt-1 h-5 w-5 shrink-0" type="checkbox" name="acceptSensitiveTerms" required/>I accept the current sensitive-data agreement for these optional matching details.</label>
  <Link className="text-sm underline" href="/terms" target="_blank" rel="noreferrer">Read Terms &amp; Privacy</Link>
 </>;
}
export function MatchingPreferencesEditor({initial=EMPTY_PREFERENCES,action,agreementId}:{initial?:MatchingPreferences;action?:ConnectedAction;agreementId?:string}){
 const router=useRouter();const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState("");
 const [ready,setReady]=useState(false);
 useEffect(()=>setReady(true),[]);
 return <section className="my-6 grid gap-4 rounded-3xl border border-[#bec7cf] bg-[#f8f8f1] p-6 text-[#023040]">
  <h2 className="text-xl font-bold">Make your matches smarter</h2><p className="text-sm leading-6">Choose interests, a goal, and optional GPA. Your saved availability also helps compare program schedules. You can clear any optional details and save again.</p>
  {!action&&<p className="text-xs leading-5">Use fictional preferences and GPA for this sample profile.</p>}
  {action?<ConnectedForm action={action} label="Save matching preferences"><Fields preferences={initial} agreementId={agreementId}/></ConnectedForm>:<form className="grid gap-5" method="post" onSubmit={async event=>{
   event.preventDefault();if(!ready||busy)return;const form=new FormData(event.currentTarget);setError("");setMessage("");setBusy(true);
   try{const preferences=preferencesFromForm(form);const {response,result}=await previewRequest("/api/demo/preferences",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({preferences,accepted:form.get("acceptSensitiveTerms")==="on"})});if(!response.ok)throw new Error(result.error||"Preferences could not be saved.");setMessage("Sample matching preferences saved. Your options are updated.");router.refresh();}
   catch(e){setError(e instanceof Error?e.message:"Please try again.");}finally{setBusy(false);}
  }}><fieldset className="grid gap-5" disabled={!ready||busy}><Fields preferences={initial}/><button className="rounded-xl bg-[#023040] px-5 py-3 font-bold text-white" type="submit">{busy?"Saving…":"Save matching preferences"}</button></fieldset>{message&&<p role="status" className="text-sm">{message}</p>}{error&&<p role="alert" className="text-sm text-red-800">{error}</p>}</form>}
 </section>;
}
