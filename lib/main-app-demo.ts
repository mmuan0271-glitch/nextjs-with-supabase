// Explicit build-time opt-in only. Preview deployments remain isolated even
// when Vercel injects the production Supabase environment variables.
export const IS_MAIN_APP_TERMS_DEMO = process.env.NEXT_PUBLIC_CONNECTPHL_MODE !== "supabase";
export const SAMPLE_EMAIL = "student@example.com";
export const SAMPLE_PASSWORD = "sample-password";
