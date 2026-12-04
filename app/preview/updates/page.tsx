import Link from "next/link";
import {IS_MAIN_APP_TERMS_DEMO} from "@/lib/main-app-demo";
import {notFound} from "next/navigation";

export const metadata = { title: "Updates preview · ConnectPHL" };

export default function Page(){
 if(!IS_MAIN_APP_TERMS_DEMO)notFound();
 const links=[
  {href:"/preview/auth-emails",title:"ConnectPHL emails",text:"Preview confirmation, recovery and account-security email designs."},
  {href:"/auth/sign-up",title:"High-school registration",text:"Try ages 13–19 and grades 9–12, with guest browsing always available."},
  {href:"/profile",title:"Smarter profile",text:"Choose a sample profile, interests, a goal and optional sample GPA."},
  {href:"/programs?category=education",title:"Study and college resources",text:"Explore SAT, AP and coding links plus clearly labeled sample programs."},
  {href:"/study-groups",title:"More study-group options",text:"Try SAT/AP sample groups or start a group from eight topic templates."},
  {href:"/planner",title:"Plan your free time",text:"Choose hours, then try the availability filter on sample programs with schedules."},
 ];
 return <main className="mx-auto max-w-5xl px-5 py-12 text-[#023040]"><Link href="/home" className="underline">ConnectPHL Home</Link><h1 className="mt-6 text-3xl font-bold">Your ConnectPHL update preview</h1><p className="my-5 max-w-3xl leading-7">Try the proposed changes using sample data. These pages do not create real accounts, send emails or change the live student database. External resource links open their providers’ websites.</p><div className="grid gap-4 sm:grid-cols-2">{links.map(item=><Link key={item.href} href={item.href} className="rounded-3xl border border-[#bfc8d1] bg-[#eeecd6] p-6"><h2 className="text-xl font-bold">{item.title}</h2><p className="my-3 text-sm leading-6">{item.text}</p><span className="font-bold underline">Try this step →</span></Link>)}</div></main>;
}
