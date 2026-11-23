import "server-only";
import { cookies } from "next/headers";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import type { NextResponse } from "next/server";
import type { DemoPersona } from "./demo-personas";
import { STUDENT_ELIGIBILITY } from "./auth/student-eligibility";

export type DemoMember = {userId:string;label:string;status:"active"|"left"|"removed";role:"owner"|"member"};
export type DemoGroup = {
  id:string; title:string; subject:string; gradeMin:number; gradeMax:number;
  meetingAt:string;durationMinutes:number;deliveryMode:"online"|"in_person"|"hybrid";
  maxMembers:number;status:"open"|"closed";moderationStatus:"pending"|"approved"|"hidden";
  createdBy:string;members:DemoMember[];locationDetails?:string;meetingUrl?:string;
};
export type DemoReport = {id:string;reporterId:string;targetType:"group"|"member"|"program";targetId:string;groupId?:string;reason:string;details:string;status:"open"|"reviewing"|"resolved"|"dismissed";createdAt:string};
export type DemoWorkspace = {version:1;groups:DemoGroup[];reports:DemoReport[]};
export const DEMO_WORKSPACE_COOKIE="connectphl_demo_groups_v1";
const owner="00000000-0000-4000-8000-000000000016";
export class DemoGroupError extends Error { constructor(message:string,public status=400){super(message);} }
const fail=(message:string,status=400):never=>{throw new DemoGroupError(message,status);};
const text=(value:unknown,label:string,min:number,max:number)=>{
  if(typeof value!=="string" || value.trim().length<min || value.trim().length>max) return fail(`${label} must contain ${min}–${max} characters.`);
  return value.trim();
};
const integer=(value:unknown,label:string,min:number,max:number)=>{
  if(typeof value!=="number"||!Number.isInteger(value)||value<min||value>max)return fail(`${label} must be a whole number from ${min} to ${max}.`);
  return value;
};
function https(value:unknown){const raw=text(value,"Meeting link",8,220);try{const u=new URL(raw);if(u.protocol!=="https:"||u.username||u.password)return fail("Use an HTTPS meeting link without login credentials.");return u.href;}catch{return fail("Use a valid HTTPS meeting link.");}}
function student(actor:DemoPersona|undefined):DemoPersona{
  if(!actor || actor.age<13) return fail("Choose an eligible sample profile before using study groups.",401);
  return actor;
}
function moderator(actor:DemoPersona|undefined):DemoPersona{if(!actor||actor.role!=="moderator")return fail("The sample moderator profile is required.",403);return actor;}
function active(group:DemoGroup,userId:string){return group.members.find(m=>m.userId===userId&&m.status==="active");}
export function initialDemoWorkspace():DemoWorkspace{
  const nextWeek=new Date(Date.now()+7*86400000).toISOString();
  return {version:1,reports:[],groups:[
    {id:"sample-algebra-circle",title:"Algebra practice circle",subject:"Math",gradeMin:9,gradeMax:11,meetingAt:nextWeek,durationMinutes:60,deliveryMode:"online",maxMembers:4,status:"open",moderationStatus:"approved",createdBy:owner,members:[{userId:owner,label:"Sample student · 16",status:"active",role:"owner"}],meetingUrl:"https://example.org/sample-algebra-room"},
    {id:"sample-biology-review",title:"Biology review team",subject:"Science",gradeMin:10,gradeMax:12,meetingAt:nextWeek,durationMinutes:45,deliveryMode:"in_person",maxMembers:2,status:"open",moderationStatus:"approved",createdBy:"sample-student-owner",members:[{userId:"sample-student-owner",label:"Sample group owner",status:"active",role:"owner"},{userId:"sample-second-member",label:"Sample group member",status:"active",role:"member"}],locationDetails:"Fictional public library study room · never a home address"},
    {id:"sample-sat-math",title:"SAT Math practice partners",subject:"SAT Math",gradeMin:9,gradeMax:12,meetingAt:nextWeek,durationMinutes:60,deliveryMode:"online",maxMembers:6,status:"open",moderationStatus:"approved",createdBy:owner,members:[{userId:owner,label:"Sample student · 16",status:"active",role:"owner"}],meetingUrl:"https://example.org/sample-sat-math"},
    {id:"sample-sat-reading",title:"SAT Reading & Writing circle",subject:"SAT Reading and Writing",gradeMin:9,gradeMax:12,meetingAt:nextWeek,durationMinutes:45,deliveryMode:"online",maxMembers:6,status:"open",moderationStatus:"approved",createdBy:owner,members:[{userId:owner,label:"Sample student · 16",status:"active",role:"owner"}],meetingUrl:"https://example.org/sample-sat-reading"},
    {id:"sample-ap-history",title:"AP history review circle",subject:"AP History",gradeMin:9,gradeMax:12,meetingAt:nextWeek,durationMinutes:60,deliveryMode:"online",maxMembers:6,status:"open",moderationStatus:"approved",createdBy:owner,members:[{userId:owner,label:"Sample student · 16",status:"active",role:"owner"}],meetingUrl:"https://example.org/sample-ap-history"},
    {id:"sample-college-planning",title:"College planning check-in",subject:"College Planning",gradeMin:9,gradeMax:12,meetingAt:nextWeek,durationMinutes:45,deliveryMode:"online",maxMembers:6,status:"open",moderationStatus:"approved",createdBy:owner,members:[{userId:owner,label:"Sample student · 16",status:"active",role:"owner"}],meetingUrl:"https://example.org/sample-college-planning"},
  ]};
}
function validWorkspace(value:unknown):value is DemoWorkspace{
 if(!value||typeof value!=="object")return false;
 const w=value as DemoWorkspace;
 return w.version===1&&Array.isArray(w.groups)&&w.groups.length<=10&&Array.isArray(w.reports)&&w.reports.length<=12
 &&w.groups.every(g=>g&&typeof g.id==="string"&&g.id.length<=80&&typeof g.title==="string"&&g.title.length<=80&&typeof g.subject==="string"&&g.subject.length<=60&&Number.isInteger(g.gradeMin)&&Number.isInteger(g.gradeMax)&&g.gradeMin>=1&&g.gradeMax<=12&&g.gradeMax>=g.gradeMin&&typeof g.meetingAt==="string"&&Number.isFinite(Date.parse(g.meetingAt))&&Number.isInteger(g.durationMinutes)&&g.durationMinutes>=15&&g.durationMinutes<=240&&Number.isInteger(g.maxMembers)&&g.maxMembers>=2&&g.maxMembers<=8&&["open","closed"].includes(g.status)&&["pending","approved","hidden"].includes(g.moderationStatus)&&["online","in_person","hybrid"].includes(g.deliveryMode)&&typeof g.createdBy==="string"&&Array.isArray(g.members)&&g.members.length<=16&&g.members.every(m=>m&&typeof m.userId==="string"&&typeof m.label==="string"&&m.label.length<=80&&["active","left","removed"].includes(m.status)&&["owner","member"].includes(m.role))&&(!g.meetingUrl||safeHttps(g.meetingUrl))&&(!g.locationDetails||(typeof g.locationDetails==="string"&&g.locationDetails.length<=220)))
 &&w.reports.every(r=>r&&typeof r.id==="string"&&typeof r.reporterId==="string"&&["group","member","program"].includes(r.targetType)&&typeof r.targetId==="string"&&r.targetId.length<=80&&typeof r.reason==="string"&&r.reason.length<=50&&typeof r.details==="string"&&r.details.length<=300&&["open","reviewing","resolved","dismissed"].includes(r.status)&&typeof r.createdAt==="string");
}
function safeHttps(value:string){try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password;}catch{return false;}}
export async function loadDemoWorkspace():Promise<DemoWorkspace>{
 const raw=(await cookies()).get(DEMO_WORKSPACE_COOKIE)?.value;
 if(raw&&raw.length<=3600)try{const data=JSON.parse(inflateRawSync(Buffer.from(raw,"base64url"),{maxOutputLength:32000}).toString());if(validWorkspace(data))return data;}catch{/* Invalid preview data resets to safe fixtures. */}
 return initialDemoWorkspace();
}
export function writeDemoWorkspace(response:NextResponse,workspace:DemoWorkspace,secure:boolean){
 if(!validWorkspace(workspace))return fail("The sample workspace is invalid. Restart the demo.");
 const value=deflateRawSync(Buffer.from(JSON.stringify(workspace))).toString("base64url");
 if(value.length>3500)return fail("This browser's sample workspace is full. Restart the study-group demo before adding more.",413);
 response.cookies.set(DEMO_WORKSPACE_COOKIE,value,{httpOnly:true,secure,sameSite:"lax",path:"/",maxAge:3600});
}
export function canViewGroup(group:DemoGroup,actor?:DemoPersona){
 if(actor?.role==="moderator"||group.createdBy===actor?.user_id)return true;
 if(group.moderationStatus!=="approved")return false;
 if(actor&&active(group,actor.user_id))return true;
 return group.status==="open"&&(!actor||(actor.grade_level>=group.gradeMin&&actor.grade_level<=group.gradeMax));
}
export function canViewMeeting(group:DemoGroup,actor?:DemoPersona){
 return !!actor&&(actor.role==="moderator"||(!!active(group,actor.user_id)&&group.moderationStatus!=="hidden"&&(group.moderationStatus==="approved"||group.createdBy===actor.user_id)));
}
export function applyGroupAction(workspace:DemoWorkspace,actor:DemoPersona|undefined,input:Record<string,unknown>){
 const me=student(actor),action=input.action;
 if(action==="create"){
  if(workspace.groups.length>=10)return fail("This preview supports four new sample groups. Restart the demo to create more.",409);
  const { minGrade, maxGrade } = STUDENT_ELIGIBILITY;
  const gradeMin = integer(input.gradeMin, "Minimum grade", minGrade, maxGrade);
  const gradeMax = integer(input.gradeMax, "Maximum grade", gradeMin, maxGrade);
  if(me.grade_level<gradeMin||me.grade_level>gradeMax)return fail("Your group's grade range must include your sample grade.");
  const meetingAt=text(input.meetingAt,"Meeting time",10,40),date=Date.parse(meetingAt);
  if(!Number.isFinite(date)||date<=Date.now())return fail("Choose a future meeting time.");
  if(!["online","in_person","hybrid"].includes(input.deliveryMode as string))return fail("Choose how your group will meet.");
  const mode=input.deliveryMode as DemoGroup["deliveryMode"];
  const g:DemoGroup={id:crypto.randomUUID(),title:text(input.title,"Group title",3,80),subject:text(input.subject,"Subject",2,60),gradeMin,gradeMax,meetingAt:new Date(date).toISOString(),durationMinutes:integer(input.durationMinutes,"Duration",15,240),deliveryMode:mode,maxMembers:integer(input.maxMembers,"Group capacity",2,8),status:"open",moderationStatus:"pending",createdBy:me.user_id,members:[{userId:me.user_id,label:me.label,status:"active",role:"owner"}]};
  if(mode!=="online")g.locationDetails=text(input.locationDetails,"Public meeting place",3,220);
  if(mode!=="in_person")g.meetingUrl=https(input.meetingUrl);
  workspace.groups.push(g);return {groupId:g.id};
 }
 if(action==="reset"){moderator(actor);const seed=initialDemoWorkspace();workspace.groups=seed.groups;workspace.reports=[];return {};}
 const group=workspace.groups.find(g=>g.id===input.groupId);
 if(!group)return fail("This study group is unavailable.",404);
 if(action==="moderate"){
  moderator(actor);if(!["pending","approved","hidden"].includes(input.moderationStatus as string))return fail("Choose a valid moderation status.");
  group.moderationStatus=input.moderationStatus as DemoGroup["moderationStatus"];return {};
 }
 if(action==="remove"){
  moderator(actor);const member=group.members.find(m=>m.userId===input.memberUserId);
  if(!member)return fail("Member not found.",404);
  if(member.role==="owner")return fail("Hide or close a group instead of removing its owner.");
  member.status="removed";return {};
 }
 if(action==="close"){
  if(group.createdBy!==me.user_id&&me.role!=="moderator")return fail("Only the owner or moderator can close this group.",403);
  group.status="closed";return {};
 }
 if(action==="leave"){
  const member=active(group,me.user_id);if(!member)return fail("You are not an active member.");
  if(member.role==="owner"&&group.status==="open")return fail("Close the group before leaving as its owner.");
  member.status="left";return {};
 }
 if(action==="join"){
  if(group.status!=="open"||group.moderationStatus!=="approved"||Date.parse(group.meetingAt)<=Date.now())return fail("This group is not accepting new members.",409);
  if(me.grade_level<group.gradeMin||me.grade_level>group.gradeMax)return fail("This group is outside your sample grade range.",403);
  const existing=group.members.find(m=>m.userId===me.user_id);
  if(existing?.status==="removed")return fail("A moderator removed this membership.",403);
  if(existing?.status==="active")return {};
  if(group.members.filter(m=>m.status==="active").length>=group.maxMembers)return fail("This group is full.",409);
  if(existing)existing.status="active";else group.members.push({userId:me.user_id,label:me.label,status:"active",role:"member"});
  return {};
 }
 return fail("Choose a supported study-group action.");
}
export function applyReportAction(workspace:DemoWorkspace,actor:DemoPersona|undefined,input:Record<string,unknown>,canReportProgram:(id:string)=>boolean=()=>false){
 const me=student(actor);
 if(input.action==="moderate"){
  moderator(actor);const report=workspace.reports.find(r=>r.id===input.reportId);
  if(!report)return fail("Report not found.",404);
  if(!["open","reviewing","resolved","dismissed"].includes(input.status as string))return fail("Choose a valid report status.");
  report.status=input.status as DemoReport["status"];return {reportId:report.id};
 }
 if(input.action!=="submit")return fail("Choose a supported report action.");
 if(workspace.reports.length>=12)return fail("This sample report queue is full. Restart the demo before adding more.",409);
 if(!["group","member","program"].includes(input.targetType as string))return fail("Choose a valid report target.");
 const targetId=text(input.targetId,"Report target",1,80),targetType=input.targetType as DemoReport["targetType"];
 const groupId=targetType==="group"?targetId:targetType==="member"&&typeof input.groupId==="string"?input.groupId:undefined;
 if(targetType==="program"){if(!canReportProgram(targetId))return fail("This program is unavailable.",404);}
 else{
  const group=workspace.groups.find(g=>g.id===groupId);
  if(!group||!canViewGroup(group,me))return fail("This group is unavailable.",404);
  if(targetType==="member"&&(!active(group,me.user_id)||!active(group,targetId)))return fail("Member reporting requires a shared active group.",403);
 }
 const reason=text(input.reason,"Report reason",1,50);
 if(!["inappropriate_content","harassment","safety","incorrect_information","other"].includes(reason))return fail("Choose a valid report reason.");
 const details=typeof input.details==="string"?input.details.trim():"";
 if(details.length>300)return fail("Keep fictional report details under 300 characters.");
 const r:DemoReport={id:crypto.randomUUID(),reporterId:me.user_id,targetType,targetId,groupId,reason,details,status:"open",createdAt:new Date().toISOString()};workspace.reports.push(r);return {reportId:r.id};
}
