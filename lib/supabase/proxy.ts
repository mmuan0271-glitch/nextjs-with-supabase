import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "./config";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const path = request.nextUrl.pathname;
  if (!IS_MAIN_APP_TERMS_DEMO && path.startsWith("/api/demo/")) {
    return NextResponse.json({ error: "Sample actions are disabled." }, { status: 404 });
  }
  // This branch's preview never refreshes a production Auth session or accepts
  // Auth callbacks. Keep this deterministic even if Vercel injects real config.
  if (IS_MAIN_APP_TERMS_DEMO) {
    const isDemoMutation = path === "/api/demo/profile"
      || path === "/api/demo/preferences"
      || path === "/api/demo/groups" || path.startsWith("/api/demo/groups/")
      || path === "/api/demo/reports" || path.startsWith("/api/demo/reports/");
    if (isDemoMutation && request.method === "POST") return supabaseResponse;
    if (!["GET", "HEAD", "OPTIONS"].includes(request.method)) {
      return NextResponse.json({ error: "This preview does not accept account or database writes." },
        { status: 405, headers: { Allow: "GET, HEAD, OPTIONS" } });
    }
    if (["/auth/callback", "/auth/confirm", "/auth/update-password", "/protected"].includes(path)) {
      const url = request.nextUrl.clone();
      url.pathname = path === "/protected" ? "/home" : "/auth/login";
      url.search = "";
      const response = NextResponse.redirect(url);
      response.headers.set("Cache-Control", "no-store");
      return response;
    }
    supabaseResponse.headers.set("X-Robots-Tag", "noindex, nofollow");
    return supabaseResponse;
  }
  const requiresSession = path === "/protected";
  const refreshesSession = requiresSession ||
    path === "/" ||
    path === "/home" ||
    path === "/teacher" ||
    path === "/admin/teachers" ||
    path === "/programs" || path.startsWith("/programs/") ||
    path === "/profile" || path === "/terms" ||
    path === "/study-groups" || path.startsWith("/study-groups/") ||
    path === "/moderation" ||
    path === "/auth" ||
    path.startsWith("/auth/");

  // Unknown paths, previews and other files should reach their own routes or
  // Next's real 404, without requiring sign-in or connecting to Supabase.
  if (!refreshesSession) return supabaseResponse;

  const config = getSupabaseConfig();

  // Guest discovery must also work before Supabase has been configured.
  if (!config) {
    if (!requiresSession) return supabaseResponse;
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

  const returningToHome = path === "/" && signedIn;
  if (returningToHome || (!signedIn && requiresSession)) {
    const url = request.nextUrl.clone();
    url.pathname = returningToHome ? "/home" : "/auth/login";
    url.search = "";
    const response = NextResponse.redirect(url);
    response.headers.set("Cache-Control", "private, no-store");
    supabaseResponse.cookies
      .getAll()
      .forEach((cookie) => response.cookies.set(cookie));
    return response;
  }

  return supabaseResponse;
}
