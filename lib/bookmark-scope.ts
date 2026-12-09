import "server-only";

import { createHash } from "node:crypto";
import { getDemoProfile } from "./demo-profile";
import { IS_MAIN_APP_TERMS_DEMO } from "./main-app-demo";
import { createClient } from "./supabase/server";

/** The browser gets a bookmark namespace, never a raw account identifier. */
export function connectedBookmarkScope(userId?: string) {
  return userId
    ? `connected:${createHash("sha256").update(`connectphl-bookmarks:${userId}`).digest("hex")}`
    : "connected:guest";
}

export async function programBookmarkScope() {
  if (IS_MAIN_APP_TERMS_DEMO) return `demo:${(await getDemoProfile())?.id ?? "guest"}`;
  try {
    const client = await createClient();
    const { data, error } = await client.auth.getUser();
    return connectedBookmarkScope(error ? undefined : data.user?.id);
  } catch {
    return connectedBookmarkScope();
  }
}
