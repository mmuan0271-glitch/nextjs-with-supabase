"use client";
import type { ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import {useMainAppDemo} from "./main-app-demo";
import { programSearch, type ProgramSearch, type ProgramMatch } from "@/lib/program-search";

export type ProgramOption={id:string;searchText:string;interestCount:number;scheduleMatch:boolean|null;sampleSlots?:string[];card:ReactNode};
export function ProgramOptions({items,demo=false,controls=true,category="education",initialSearch}:{items:ProgramOption[];demo?:boolean;controls?:boolean;category?:string;initialSearch?:ProgramSearch}){
 const params=useSearchParams();
 const {query:search,match}=programSearch(params===null?initialSearch?.query:params.get("q"),params===null?initialSearch?.match:params.get("match"));
 const {calendarDraft}=useMainAppDemo();
 function updateFilters(value:string,nextMatch:ProgramMatch){
  const bounded=value.slice(0,100);
  // Keep links to other categories in sync without a server request on each
  // keystroke. This only narrows rows already authorized by the backend.
  const url=new URL(window.location.href);
  url.searchParams.set("category",category);
  if(bounded)url.searchParams.set("q",bounded);else url.searchParams.delete("q");
  if(nextMatch!=="all")url.searchParams.set("match",nextMatch);else url.searchParams.delete("match");
  window.history.replaceState(null,"",url.pathname+url.search+url.hash);
 }
 const options=items.map(item=>({...item,scheduleMatch:demo&&item.sampleSlots?.length&&calendarDraft?.length?item.sampleSlots.every(slot=>calendarDraft.includes(slot)):item.scheduleMatch}));
 const visible=options.filter(item=>item.searchText.toLowerCase().includes(search.trim().toLowerCase())&&(match!=="interests"||item.interestCount>0)&&(match!=="schedule"||item.scheduleMatch===true))
  .sort((a,b)=>b.interestCount-a.interestCount||Number(b.scheduleMatch===true)-Number(a.scheduleMatch===true));
 return <section aria-label="Program options" className="my-5 grid gap-5">
  {controls&&<form method="get" action="/programs" className="grid gap-3 rounded-2xl border border-[#bfc8d1] bg-[#f8f8f1] p-4 sm:grid-cols-[1fr_230px]" onSubmit={event=>{event.preventDefault();updateFilters(search,match);}}>
   <input type="hidden" name="category" value={category}/>
   <label className="grid gap-2 text-sm font-bold">Search options<input className="min-w-0 rounded-xl border border-[#bfc8d1] bg-white p-3 font-normal" type="search" name="q" maxLength={100} value={search} onChange={event=>updateFilters(event.target.value,match)} placeholder="SAT, coding, music…"/></label>
   <label className="grid gap-2 text-sm font-bold">Show<select className="rounded-xl border border-[#bfc8d1] bg-white p-3 font-normal" name="match" value={match} onChange={event=>updateFilters(search,programSearch("",event.target.value).match)}><option value="all">All eligible options</option><option value="interests">Matches my interests</option><option value="schedule">Fits my availability</option></select></label>
  </form>}
  {controls&&<p role="status" className="text-sm">{visible.length} {visible.length===1?"option":"options"}{match!=="all"?" match this filter":" available"}. {(match!=="all"||search)&&<button className="underline" type="button" onClick={()=>updateFilters("","all")}>Clear filters</button>}</p>}
  {!visible.length&&<div className="rounded-2xl border border-[#bfc8d1] p-5"><h3 className="font-bold">No options match these filters yet.</h3><p className="my-3 text-sm leading-6">Try another search, clear the filters, or update your Smart Profile. Schedule matches need published session times.</p><button className="underline" type="button" onClick={()=>updateFilters("","all")}>Show all options</button></div>}
  <div className="grid gap-5 md:grid-cols-2">{visible.map(item=><div className="min-w-0" key={item.id}>
   {(item.interestCount>0||item.scheduleMatch!==null)&&<p className="mb-2 text-xs font-bold text-[#24594e]">{item.interestCount>0?`${item.interestCount} shared ${item.interestCount===1?"interest":"interests"}`:""}{item.scheduleMatch!==null?` ${item.scheduleMatch?"· Fits your availability":"· Outside your availability"}`:""}</p>}{item.card}
  </div>)}</div>
 </section>;
}
