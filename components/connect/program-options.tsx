"use client";
import {useState,type ReactNode} from "react";
import {useMainAppDemo} from "./main-app-demo";

export type ProgramOption={id:string;searchText:string;interestCount:number;scheduleMatch:boolean|null;sampleSlots?:string[];card:ReactNode};
export function ProgramOptions({items,demo=false,controls=true}:{items:ProgramOption[];demo?:boolean;controls?:boolean}){
 const [search,setSearch]=useState(""),[match,setMatch]=useState("all");
 const {calendarDraft}=useMainAppDemo();
 const options=items.map(item=>({...item,scheduleMatch:demo&&item.sampleSlots?.length&&calendarDraft?.length?item.sampleSlots.every(slot=>calendarDraft.includes(slot)):item.scheduleMatch}));
 const visible=options.filter(item=>item.searchText.toLowerCase().includes(search.trim().toLowerCase())&&(match!=="interests"||item.interestCount>0)&&(match!=="schedule"||item.scheduleMatch===true))
  .sort((a,b)=>b.interestCount-a.interestCount||Number(b.scheduleMatch===true)-Number(a.scheduleMatch===true));
 return <section aria-label="Program options" className="my-5 grid gap-5">
  {controls&&<form method="get" className="grid gap-3 rounded-2xl border border-[#bfc8d1] bg-[#f8f8f1] p-4 sm:grid-cols-[1fr_230px]" onSubmit={event=>event.preventDefault()}>
   <label className="grid gap-2 text-sm font-bold">Search options<input className="min-w-0 rounded-xl border border-[#bfc8d1] bg-white p-3 font-normal" type="search" name="search" maxLength={100} value={search} onChange={event=>setSearch(event.target.value)} placeholder="SAT, coding, music…"/></label>
   <label className="grid gap-2 text-sm font-bold">Show<select className="rounded-xl border border-[#bfc8d1] bg-white p-3 font-normal" value={match} onChange={event=>setMatch(event.target.value)}><option value="all">All eligible options</option><option value="interests">Matches my interests</option><option value="schedule">Fits my availability</option></select></label>
  </form>}
  {controls&&<p role="status" className="text-sm">{visible.length} {visible.length===1?"option":"options"}{match!=="all"?" match this filter":" available"}. {match!=="all"&&<button className="underline" type="button" onClick={()=>{setMatch("all");setSearch("");}}>Clear filters</button>}</p>}
  {!visible.length&&<div className="rounded-2xl border border-[#bfc8d1] p-5"><h3 className="font-bold">No options match these filters yet.</h3><p className="my-3 text-sm leading-6">Try another search, clear the filters, or update your Smart Profile. Schedule matches need published session times.</p><button className="underline" type="button" onClick={()=>{setMatch("all");setSearch("");}}>Show all options</button></div>}
  <div className="grid gap-5 md:grid-cols-2">{visible.map(item=><div className="min-w-0" key={item.id}>
   {(item.interestCount>0||item.scheduleMatch!==null)&&<p className="mb-2 text-xs font-bold text-[#24594e]">{item.interestCount>0?`${item.interestCount} shared ${item.interestCount===1?"interest":"interests"}`:""}{item.scheduleMatch!==null?` ${item.scheduleMatch?"· Fits your availability":"· Outside your availability"}`:""}</p>}{item.card}
  </div>)}</div>
 </section>;
}
