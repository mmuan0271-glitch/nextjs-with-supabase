import { NextResponse, type NextRequest } from "next/server";
import { DEMO_PERSONAS, DEMO_PROFILE_COOKIE } from "@/lib/demo-personas";
import { DEMO_AGREEMENT_VERSION } from "@/lib/demo-agreement";
import { isSameOriginDemoRequest } from "@/lib/demo-request";
import {DEMO_PREFERENCES_COOKIE} from "@/lib/demo-preferences";

export async function POST(request: NextRequest) {
  const headers = { "Cache-Control": "private, no-store" };
  if (!isSameOriginDemoRequest(request)) {
    return NextResponse.json({ error: "Open the demo in this browser before changing its sample profile." }, { status: 403, headers });
  }
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json({ error: "Send a JSON sample profile." }, { status: 415, headers });
  }
  const raw = await request.text();
  if (raw.length > 1024) return NextResponse.json({ error: "This demo accepts sample selections only." }, { status: 413, headers });
  let body;
  try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: "Choose a sample profile." }, { status: 400, headers }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Choose a sample profile." }, { status: 400, headers });
  const clear = body.action === "clear";
  const profile = DEMO_PERSONAS.find(p => p.id === body.presetId);
  if (!clear && (!profile || body.accepted !== true || body.agreementVersion !== DEMO_AGREEMENT_VERSION)) {
    return NextResponse.json({ error: body.presetId === "outside-school-range"
      ? "Student accounts require ages 13–19 and grades 9–12. You can browse as a guest."
      : "Choose a sample profile and explicitly accept the current draft agreement." }, { status: 400, headers });
  }
  const response = NextResponse.json({ ok: true, profile: clear ? null : profile }, { headers });
  response.cookies.set(DEMO_PROFILE_COOKIE, clear ? "" : `${DEMO_AGREEMENT_VERSION}:${profile!.id}`, {
    httpOnly: true, secure: new URL(request.url).protocol === "https:", sameSite: "lax", path: "/", maxAge: clear ? 0 : 3600,
  });
  if(clear)response.cookies.delete(DEMO_PREFERENCES_COOKIE);
  return response;
}
