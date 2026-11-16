import {NextRequest,NextResponse} from "next/server";
import {IS_MAIN_APP_TERMS_DEMO} from "@/lib/main-app-demo";
import {getDemoProfile} from "@/lib/demo-profile";
import {DEMO_PREFERENCES_COOKIE} from "@/lib/demo-preferences";
import {validateMatchingPreferences} from "@/lib/matching";
import {isSameOriginDemoRequest} from "@/lib/demo-request";
export async function POST(request:NextRequest){
  if(!IS_MAIN_APP_TERMS_DEMO)return NextResponse.json({error:"Not found"},{status:404});
  if(!isSameOriginDemoRequest(request))return NextResponse.json({error:"Open this form in the preview."},{status:403});
  const actor=await getDemoProfile();if(!actor)return NextResponse.json({error:"Choose a sample profile first."},{status:401});
  const raw=await request.text();if(raw.length>2048)return NextResponse.json({error:"Preferences are too large."},{status:413});
  try{
    const input=JSON.parse(raw);if(input.accepted!==true)throw new Error("Accept the agreement for these optional sample details.");
    const preferences=validateMatchingPreferences(input.preferences);
    const response=NextResponse.json({ok:true,preferences});
    response.cookies.set(DEMO_PREFERENCES_COOKIE,JSON.stringify({actor:actor.id,preferences}),{httpOnly:true,secure:request.nextUrl.protocol==="https:",sameSite:"lax",path:"/",maxAge:3600});
    return response;
  }catch(error){return NextResponse.json({error:error instanceof Error?error.message:"Check your preferences."},{status:400});}
}
