import type { NextConfig } from "next";

// Vercel production must keep real Auth. Feature deployments stay isolated by
// default, even when Vercel supplies the production Supabase public variables.
const production = process.env.VERCEL_ENV === "production";
const applicationMode = production ? "supabase"
  : process.env.VERCEL_ENV === "preview" ? "demo"
  : process.env.NEXT_PUBLIC_CONNECTPHL_MODE ?? "demo";
if (!["demo", "supabase"].includes(applicationMode)) {
  throw new Error("NEXT_PUBLIC_CONNECTPHL_MODE must be demo or supabase.");
}

const development = process.env.NODE_ENV === "development";
let supabaseOrigin = "";
if (applicationMode === "supabase" && process.env.NEXT_PUBLIC_SUPABASE_URL) {
  try {
    const url = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL.trim());
    if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password) supabaseOrigin = url.origin;
  } catch {
    // The Auth forms separately handle missing or invalid connection settings.
  }
}

// Next's prerendered shells and streaming inline scripts require inline script
// execution. A nonce-based policy would require replacing partial prerendering.
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'none'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "frame-src 'self'",
  "form-action 'self'",
  `script-src 'self' 'unsafe-inline'${development ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "manifest-src 'self'",
  `connect-src 'self'${supabaseOrigin ? ` ${supabaseOrigin}` : ""}${development ? " ws: wss:" : ""}`,
].join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  env: { NEXT_PUBLIC_CONNECTPHL_MODE: applicationMode },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: contentSecurityPolicy },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "DENY" },
      ],
    }];
  },
};

export default nextConfig;
