"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import type { ComponentProps } from "react";
import { programSearch, programSearchHref, type BrowseCategory } from "@/lib/program-search";

type LinkContent = Omit<ComponentProps<typeof Link>, "href">;

function browseCategory(value: string | null): BrowseCategory | null {
  return value === "all" || value === "education" || value === "opportunities" || value === "activities" ? value : null;
}

export function ProgramLink({ id, ...props }: { id: string } & LinkContent) {
  const params = useSearchParams();
  const category = browseCategory(params.get("category")) ?? "all";
  const search = programSearch(params.get("q"), params.get("match"), params.get("filters"));
  const query = new URLSearchParams({ fromCategory: category });
  if (search.query) query.set("q", search.query);
  if (search.match !== "all") query.set("match", search.match);
  if (search.filters?.length) query.set("filters", search.filters.join(","));
  return <Link href={`/programs/${encodeURIComponent(id)}?${query}`} {...props} />;
}

export function BackToPrograms({ category, className }: { category: BrowseCategory; className?: string }) {
  const params = useSearchParams();
  const from = browseCategory(params.get("fromCategory"));
  const search = programSearch(from ? params.get("q") : null, from ? params.get("match") : null, from ? params.get("filters") : null);
  return <Link className={className} href={programSearchHref(from ?? category, search)}><ArrowLeft size={16} aria-hidden="true" /> Back to programs</Link>;
}
