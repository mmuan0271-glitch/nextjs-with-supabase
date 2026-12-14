import { getAuthErrorPath } from "@/lib/auth/redirect";
import { callbackDestination } from "@/lib/auth/journey";
import { createClient } from "@/lib/supabase/server";
import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

const emailOtpTypes: ReadonlySet<string> = new Set([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  const next = type === "signup" ? "/home"
    : callbackDestination(url.searchParams.get("next") ?? (type === "recovery" ? "/auth/update-password" : "/home"));
  let destination = getAuthErrorPath(
    "This confirmation link is missing or has expired. Please request a new link.",
  );

  if (tokenHash && type && emailOtpTypes.has(type)) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.verifyOtp({
        type: type as EmailOtpType,
        token_hash: tokenHash,
      });
      if (!error && data.session) destination = next;
    } catch {
      destination = getAuthErrorPath(
        "We could not confirm this link. Please try again or request a new link.",
      );
    }
  }

  const response = NextResponse.redirect(new URL(destination, url.origin));
  response.headers.set("Cache-Control", "no-store");
  return response;
}
