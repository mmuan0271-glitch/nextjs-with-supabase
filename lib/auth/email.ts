import { callbackDestination } from "./journey";

export function authEmailCallback(origin: string, next: string): string {
  // Use the requesting browser's origin so its PKCE verifier is available
  // when the link returns. List each supported origin in Supabase Auth.
  const url = new URL("/auth/callback", origin);
  url.searchParams.set("next", callbackDestination(next));
  return url.toString();
}

export function authEmailError(error: unknown): string {
  const code = error && typeof error === "object" && "code" in error ? error.code : undefined;
  const status = error && typeof error === "object" && "status" in error ? error.status : undefined;

  if (status === 429 || code === "over_email_send_rate_limit" || code === "over_request_rate_limit") {
    return "Please wait a minute before requesting another email.";
  }
  if (code === "email_address_invalid") return "Enter a valid email address and try again.";
  if (code === "weak_password") return "Choose a stronger password and try again.";
  return "That request couldn’t be completed. Please try again in a few minutes.";
}
