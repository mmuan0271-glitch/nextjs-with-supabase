import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "./config";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const path = request.nextUrl.pathname;
  // Planning is independent of accounts and never reads or refreshes a session.
  if (path === "/planner" || path === "/preview/smart-profile" || path === "/preview/connectphl" || path.startsWith("/preview/connectphl/")) return supabaseResponse;
  const isPublicRoute =
    path === "/" ||
    path === "/home" ||
    path === "/auth" ||
    path.startsWith("/auth/");
  const config = getSupabaseConfig();

  // Guest discovery must also work before Supabase has been configured.
  if (!config) {
    if (isPublicRoute) return supabaseResponse;
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  const supabase = createServerClient(config.url, config.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  // Validate identity and refresh cookies, including on the public home screen.
  // A client-provided session cookie alone is not proof of identity.
  let signedIn = false;
  try {
    const { data, error } = await supabase.auth.getClaims();
    signedIn = !error && !!data?.claims;
  } catch {
    // An unavailable auth service must not take guest discovery offline.
    signedIn = false;
  }

  if (!signedIn && !isPublicRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    url.search = "";
    const response = NextResponse.redirect(url);
    supabaseResponse.cookies
      .getAll()
      .forEach((cookie) => response.cookies.set(cookie));
    return response;
  }

  return supabaseResponse;
}
