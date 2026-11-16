import type { DemoPersona } from "./demo-personas";

type PreviewResult = { ok?: boolean; error?: string; profile?: DemoPersona | null; groupId?: string };

/** No automatic retries: an interrupted write may already have been saved. */
export async function previewRequest(path: string, options: RequestInit) {
  if (!path.startsWith("/api/demo/")) throw new Error("Choose a valid preview action.");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(path, { ...options, signal: controller.signal });
    const result: PreviewResult = await response.json();
    if (!result || typeof result !== "object" || Array.isArray(result) || response.ok && result.ok !== true) {
      throw new Error("Unexpected preview response.");
    }
    return { response, result };
  } catch {
    throw new Error("We couldn’t confirm that change. Reload this page before trying again, or return Home to keep browsing.");
  } finally { clearTimeout(timer); }
}
