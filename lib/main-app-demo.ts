// next.config.ts binds one mode into both server and browser bundles. Vercel
// production requires real Auth; feature previews default to isolated fixtures.
export const IS_MAIN_APP_TERMS_DEMO = process.env.NEXT_PUBLIC_CONNECTPHL_MODE !== "supabase";
export const SAMPLE_EMAIL = "student@example.com";
export const SAMPLE_PASSWORD = "sample-password";
