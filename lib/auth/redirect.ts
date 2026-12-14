const localOrigin = "https://connectphl.invalid";

export function getSafeRedirectPath(
  value: string | null | undefined,
  fallback = "/home",
): string {
  if (!value) return fallback;

  // Reject browser-normalized and encoded forms of off-site redirects, too.
  let decoded = value;
  for (let i = 0; i < 8; i += 1) {
    if (
      !decoded.startsWith("/") ||
      decoded.startsWith("//") ||
      /[\\\u0000-\u0020\u007f]/.test(decoded)
    ) {
      return fallback;
    }
    try {
      const normalized = new URL(decoded, localOrigin);
      if (
        normalized.origin !== localOrigin ||
        normalized.pathname.startsWith("//")
      ) {
        return fallback;
      }
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      if (i === 7) return fallback;
      decoded = next;
    } catch {
      return fallback;
    }
  }

  try {
    const target = new URL(value, localOrigin);
    if (target.origin !== localOrigin || target.pathname.startsWith("//")) {
      return fallback;
    }
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return fallback;
  }
}

export function getAuthErrorPath(message: string): string {
  return `/auth/error?${new URLSearchParams({ error: message })}`;
}

/** The caller supplies a validated local path. Keep the browser on the origin that set its session cookie. */
export function authRedirectResponse(destination: string) {
  return new Response(null, {
    status: 303,
    headers: {
      Location: destination,
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}
