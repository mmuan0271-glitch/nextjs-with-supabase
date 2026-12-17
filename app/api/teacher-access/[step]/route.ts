import { NextResponse, type NextRequest } from "next/server";
import { cancelAccess, resendAccessCode, startAccess, verifyAccessCode } from "@/lib/auth/teacher-access-server";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";

export async function POST(request: NextRequest, { params }: { params: Promise<{ step: string }> }) {
  if (IS_MAIN_APP_TERMS_DEMO) return new NextResponse(null, { status: 404 });
  switch ((await params).step) {
    case "start": return startAccess(request);
    case "verify": return verifyAccessCode(request);
    case "resend": return resendAccessCode(request);
    case "cancel": return cancelAccess(request);
    default: return new NextResponse(null, { status: 404 });
  }
}
