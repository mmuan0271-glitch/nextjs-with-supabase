import type { NextRequest } from "next/server";

/** Compare to the HTTP Host, since Next may normalize request.url to localhost. */
export function isSameOriginDemoRequest(request: NextRequest) {
  const raw = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!raw || !host || request.headers.get("sec-fetch-site") === "cross-site") return false;
  try {
    const origin = new URL(raw);
    const forwarded = process.env.VERCEL ? request.headers.get("x-forwarded-proto") : null;
    const protocol = forwarded === "https" || forwarded === "http" ? `${forwarded}:` : request.nextUrl.protocol;
    return raw === origin.origin && ["https:", "http:"].includes(origin.protocol)
      && origin.protocol === protocol && origin.host.toLowerCase() === host.toLowerCase();
  } catch { return false; }
}
