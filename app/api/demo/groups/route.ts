import { isSameOriginDemoRequest } from "@/lib/demo-request";
import { NextRequest, NextResponse } from "next/server";
import { getDemoProfile } from "@/lib/demo-profile";
import { applyGroupAction, DemoGroupError, loadDemoWorkspace, writeDemoWorkspace } from "@/lib/demo-groups";

export async function POST(request:NextRequest){
 try{
  if(!isSameOriginDemoRequest(request))throw new DemoGroupError("Use this preview's own form to update study groups.",403);
  if(!request.headers.get("content-type")?.includes("application/json"))throw new DemoGroupError("Send a JSON form.",415);
  const raw=await request.text();if(raw.length>4096)throw new DemoGroupError("The sample group form is too large.",413);
  let input:unknown;try{input=JSON.parse(raw);}catch{throw new DemoGroupError("The form could not be read.");}
  if(!input||typeof input!=="object"||Array.isArray(input))throw new DemoGroupError("Send a valid group form.");
  const actor=await getDemoProfile(),workspace=await loadDemoWorkspace();
  const result=applyGroupAction(workspace,actor,input as Record<string,unknown>);
  const response=NextResponse.json({ok:true,...result},{headers:{"Cache-Control":"private, no-store"}});
  writeDemoWorkspace(response,workspace,request.nextUrl.protocol==="https:");return response;
 }catch(error){return NextResponse.json({error:error instanceof DemoGroupError?error.message:"The sample group could not be updated. Please try again."},{status:error instanceof DemoGroupError?error.status:500,headers:{"Cache-Control":"private, no-store"}});}
}
