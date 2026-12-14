import { authRedirectResponse, getAuthErrorPath } from "@/lib/auth/redirect";
import { callbackDestination } from "@/lib/auth/journey";
import { createClient } from "@/lib/supabase/server";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = callbackDestination(url.searchParams.get("next"));
  let destination = getAuthErrorPath(
    "This sign-in link is missing or has expired. Please request a new link.",
  );

  if (code) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error && data.session) destination = next;
    } catch {
      destination = getAuthErrorPath(
        "We could not complete sign-in. Please try again or request a new link.",
      );
    }
  }

  return authRedirectResponse(destination);
}
