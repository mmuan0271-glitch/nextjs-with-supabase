import { getAuthErrorPath } from "@/lib/auth/redirect";
import { callbackDestination } from "@/lib/auth/journey";
import { createClient } from "@/lib/supabase/server";
import { NextResponse, type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const flowId = url.searchParams.get("sb_flow_id");
  const next = callbackDestination(url.searchParams.get("next"));
  let destination = getAuthErrorPath(
    "This sign-in link is missing or has expired. Please request a new link.",
  );

  if (code) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code, flowId ? { flowId } : undefined);
      if (!error) destination = next;
    } catch {
      destination = getAuthErrorPath(
        "We could not complete sign-in. Please try again or request a new link.",
      );
    }
  }

  const response = NextResponse.redirect(new URL(destination, url.origin));
  response.headers.set("Cache-Control", "no-store");
  return response;
}
