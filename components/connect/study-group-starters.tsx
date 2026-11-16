import Link from "next/link";
import {STUDY_GROUP_STARTERS} from "@/lib/study-group-starters";
export function StudyGroupStarters({interests=[]}:{interests?:string[]}){
 const starters=[...STUDY_GROUP_STARTERS].sort((a,b)=>b.interests.filter(id=>interests.includes(id)).length-a.interests.filter(id=>interests.includes(id)).length);
 return <section className="my-7 rounded-3xl border border-[#bdc7d1] bg-[#f8f8f1] p-5 text-[#023040]">
  <h2 className="text-xl font-bold">Start with a study topic</h2><p className="my-3 text-sm leading-6">Choose a starting point, then supply a real meeting time and public place or online link. These are group templates, not existing meetings or College Board-sponsored groups. New groups wait for moderator approval.</p>
  <div className="grid gap-3 sm:grid-cols-2">{starters.map(starter=><Link key={starter.id} href={`/study-groups/new?template=${starter.id}`} className="rounded-2xl border border-[#bdc7d1] bg-white p-4"><h3 className="text-base font-bold">{starter.title}</h3><p className="my-2 text-sm leading-6">{starter.description}</p><span className="text-sm font-bold underline">Start this group</span></Link>)}</div>
 </section>;
}
