export const INTERESTS = [
  {id:"academic-support",name:"Academic support"}, {id:"stem",name:"STEM"},
  {id:"college-careers",name:"College and careers"}, {id:"arts",name:"Arts"},
  {id:"music",name:"Music"}, {id:"sports",name:"Sports"},
  {id:"gaming",name:"Gaming"}, {id:"community-service",name:"Community service"},
] as const;
export const MATCHING_GOALS = [
  {id:"improve-grades",name:"Improve my grades",category:"education"},
  {id:"test-prep",name:"Prepare for SAT or AP",category:"education"},
  {id:"college-planning",name:"Plan for college",category:"opportunities"},
  {id:"career-exploration",name:"Explore a career",category:"opportunities"},
  {id:"explore-interests",name:"Try an activity",category:"activities"},
] as const;
export type MatchingPreferences = { interestIds: string[]; goal: string | null; gpa: number | null };
export const EMPTY_PREFERENCES: MatchingPreferences = {interestIds:[],goal:null,gpa:null};
export function validateMatchingPreferences(value: unknown): MatchingPreferences {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Choose your matching preferences.");
  const p=value as Record<string,unknown>;
  if(Object.keys(p).some(key=>!["interestIds","goal","gpa"].includes(key))) throw new Error("Send only matching preferences.");
  if(!Array.isArray(p.interestIds)||p.interestIds.length>8||p.interestIds.some(id=>typeof id!=="string"||!INTERESTS.some(i=>i.id===id))) throw new Error("Choose valid interests.");
  if(p.goal!==null&&(typeof p.goal!=="string"||!MATCHING_GOALS.some(g=>g.id===p.goal))) throw new Error("Choose a valid goal.");
  if(p.gpa!==null&&(typeof p.gpa!=="number"||!Number.isFinite(p.gpa)||p.gpa<0||p.gpa>4||Math.abs(Math.round(p.gpa*100)-p.gpa*100)>1e-8)) throw new Error("GPA is optional; use a number from 0 to 4 with up to two decimal places.");
  return {interestIds:[...new Set(p.interestIds as string[])],goal:p.goal as string|null,gpa:p.gpa as number|null};
}
export function preferencesFromForm(form: FormData): MatchingPreferences {
  const gpa=String(form.get("gpa")??"").trim();
  return validateMatchingPreferences({interestIds:form.getAll("interestIds"),goal:form.get("goal")||null,gpa:gpa===""?null:Number(gpa)});
}
