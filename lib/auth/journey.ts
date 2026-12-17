import { journeyReturn, profileHref } from "../journey";
import { getSafeRedirectPath } from "./redirect";

export const SIGNUP_TERMS_URL = "https://connectphilly.vercel.app/terms?from=signup";

/** Auth is a gate into the app, never a destination that can gate itself. */
export function signInDestination(value?: string | null): string {
  const safe = getSafeRedirectPath(value);
  const target = new URL(safe, "https://connectphl.invalid");
  if (target.pathname === "/profile") {
    return profileHref(target.searchParams.get("next") ?? undefined, target.searchParams.get("edit") === "1");
  }
  return journeyReturn(safe)?.href ?? "/home";
}

export function signupDestination(value?: string | null): string {
  const destination = signInDestination(value);
  return destination.startsWith("/profile") ? destination : profileHref(destination === "/home" ? undefined : destination);
}

export function accountHref(page: "login" | "sign-up", next?: string) {
  const target = signInDestination(next);
  return `/auth/${page}${target === "/home" ? "" : `?${new URLSearchParams({ next: target })}`}`;
}

/** Password recovery has one extra destination; callbacks cannot call themselves. */
export function callbackDestination(value?: string | null) {
  return getSafeRedirectPath(value) === "/auth/update-password" ? "/auth/update-password" : signInDestination(value);
}
