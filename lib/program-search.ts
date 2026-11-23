export type ProgramMatch = "all" | "interests" | "schedule";
export type BrowseCategory = "all" | "education" | "opportunities" | "activities";
export type ProgramSearch = { query: string; match: ProgramMatch };

export function programSearch(query: unknown, match: unknown): ProgramSearch {
  return {
    query: typeof query === "string" ? query.slice(0, 100) : "",
    match: match === "interests" || match === "schedule" ? match : "all",
  };
}

export function programSearchHref(category: string, search: ProgramSearch): string {
  const params = new URLSearchParams({ category });
  if (search.query) params.set("q", search.query);
  if (search.match !== "all") params.set("match", search.match);
  return `/programs?${params}`;
}
