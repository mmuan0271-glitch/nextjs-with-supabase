import { isSameOriginDemoRequest } from "@/lib/demo-request";
import { NextRequest, NextResponse } from "next/server";
import { getDemoProfile } from "@/lib/demo-profile";
import { findVisibleProgram } from "@/lib/program-catalog";
import { applyReportAction, DemoGroupError, loadDemoWorkspace, writeDemoWorkspace } from "@/lib/demo-groups";

export async function POST(request:NextRequest){
 try{
  if(!isSameOriginDemoRequest(request))throw new DemoGroupError("Use this preview's own form to send reports.",403);
  if(!request.headers.get("content-type")?.includes("application/json"))throw new DemoGroupError("Send a JSON form.",415);
  const raw=await request.text();if(raw.length>2048)throw new DemoGroupError("The sample report is too large.",413);
  let input:unknown;try{input=JSON.parse(raw);}catch{throw new DemoGroupError("The report could not be read.");}
  if(!input||typeof input!=="object"||Array.isArray(input))throw new DemoGroupError("Send a valid report form.");
  const actor=await getDemoProfile(),workspace=await loadDemoWorkspace();
  const result=applyReportAction(workspace,actor,input as Record<string,unknown>,id=>!!findVisibleProgram(id,actor));
  const response=NextResponse.json({ok:true,...result},{headers:{"Cache-Control":"private, no-store"}});
  writeDemoWorkspace(response,workspace,request.nextUrl.protocol==="https:");return response;
 }catch(error){return NextResponse.json({error:error instanceof DemoGroupError?error.message:"The sample report could not be sent. Please try again."},{status:error instanceof DemoGroupError?error.status:500,headers:{"Cache-Control":"private, no-store"}});}
}
