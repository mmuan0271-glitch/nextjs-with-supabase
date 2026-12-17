import {studyGroupStarter} from "./study-group-starters";
import { programSearch, programSearchHref } from "./program-search";
export type JourneyCategory = "education" | "opportunities" | "activities";
export const CATEGORY_LABELS: Record<JourneyCategory, string> = {
  education: "Education", opportunities: "Opportunities", activities: "Activities",
};
export type JourneyReturn = { href: string; label: string; action: string };

// A return destination is navigation context, never identity or authorization.
// Canonicalize only known app routes; discard foreign URLs and recursive flows.
export function journeyReturn(value: unknown): JourneyReturn | undefined {
  if (typeof value !== "string" || value.length > 300 || !value.startsWith("/")
    || value.startsWith("//") || /[\\\r\n]/.test(value)) return;
  let url: URL;
  try { url = new URL(value, "https://connectphl.invalid"); } catch { return; }
  if (url.origin !== "https://connectphl.invalid") return;
  const path = url.pathname;
  if(path==="/study-groups/new"){
    const starter=studyGroupStarter(url.searchParams.get("template"));
    return {href:starter?`${path}?template=${starter.id}`:path,label:"Back to group setup",action:"Continue creating your group"};
  }
  if (path === "/programs") {
    const category = url.searchParams.get("category");
    const id = category === "all" || category === "opportunities" || category === "activities" ? category : "education";
    const label = id === "all" ? "all categories" : CATEGORY_LABELS[id];
    return { href: programSearchHref(id, programSearch(url.searchParams.get("q"), url.searchParams.get("match"), url.searchParams.get("filters"))), label: `Back to ${label}`, action: `See ${label.toLowerCase()} matches` };
  }
  const fixed: Record<string, [string, string]> = {
    "/home": ["Back to home", "Choose a category"],
    "/planner": ["Back to my week", "Continue planning my week"],
    "/study-groups": ["Back to study groups", "Explore study groups"],
    "/study-groups/new": ["Back to group setup", "Continue creating your group"],
    "/moderation": ["Back to moderator preview", "Open moderator preview"],
    "/admin/teachers": ["Back to teacher access review", "Review teacher access"],
  };
  if (fixed[path]) return { href: path, label: fixed[path][0], action: fixed[path][1] };
  if (/^\/programs\/[a-zA-Z0-9-]{1,80}$/.test(path)) return { href: path, label: "Back to program", action: "Return to this program" };
  if (/^\/study-groups\/[a-zA-Z0-9-]{1,80}$/.test(path)) return { href: path, label: "Back to study group", action: "Continue to this study group" };
}

export function profileHref(next?: string, edit = false) {
  const target = journeyReturn(next);
  const params = new URLSearchParams();
  if (target) params.set("next", target.href);
  if (edit) params.set("edit", "1");
  return `/profile${params.size ? `?${params}` : ""}`;
}

export function profileBrowseHref(returnTo?: JourneyReturn): string {
  const href = returnTo?.href;
  if (href === "/home" || href === "/planner" || href === "/programs"
    || href?.startsWith("/programs?") || href?.startsWith("/programs/")) return href;
  return "/programs?category=all";
}
