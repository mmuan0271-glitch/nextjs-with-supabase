export type ProgramMatch = "all" | "interests" | "schedule";
export type BrowseCategory = "all" | "education" | "opportunities" | "activities";
export const QUICK_FILTERS = [
  { id: "free", label: "Free" },
  { id: "online", label: "Online" },
  { id: "after-school", label: "After school" },
] as const;
export type ProgramFilter = (typeof QUICK_FILTERS)[number]["id"];
export type ProgramSearch = { query: string; match: ProgramMatch; filters?: ProgramFilter[] };

export function programSearch(query: unknown, match: unknown, filters?: unknown): ProgramSearch {
  const selected = typeof filters === "string" ? filters.split(",") : [];
  return {
    query: typeof query === "string" ? query.slice(0, 100) : "",
    match: match === "interests" || match === "schedule" ? match : "all",
    filters: QUICK_FILTERS.filter(filter => selected.includes(filter.id)).map(filter => filter.id),
  };
}

export function programSearchHref(category: string, search: ProgramSearch): string {
  const params = new URLSearchParams({ category });
  if (search.query) params.set("q", search.query);
  if (search.match !== "all") params.set("match", search.match);
  if (search.filters?.length) params.set("filters", search.filters.join(","));
  return `/programs?${params}`;
}

const fillerWords = new Set(["a", "an", "for", "the"]);
function words(value: string) {
  return (value.toLowerCase().replace(/\bafter[ -]+school\b/g, "afterschool").match(/[\p{L}\p{N}]+/gu) ?? [])
    .map(word => /^tutor(s|ing)?$/.test(word) ? "tutoring" : word);
}

export function matchesProgram(text: string, known: readonly ProgramFilter[], search: ProgramSearch) {
  if (search.filters?.some(filter => !known.includes(filter))) return false;
  const terms = words(text);
  return words(search.query).filter(term => !fillerWords.has(term)).every(term => {
    if (term === "free" || term === "online") return known.includes(term);
    if (term === "afterschool") return known.includes("after-school");
    return terms.some(word => word.startsWith(term));
  });
}
