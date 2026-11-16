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
const nextConfig: NextConfig = {
  cacheComponents: true,
  env: { NEXT_PUBLIC_CONNECTPHL_MODE: applicationMode },
};

export default nextConfig;
