"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { ProjectCard, type ProjectSummary } from "./project-card";
import { cn } from "@/lib/utils";
import { PROJECT_CATEGORY_LABELS, type ProjectCategoryStr } from "@/lib/student";

const CATEGORIES = Object.keys(PROJECT_CATEGORY_LABELS) as ProjectCategoryStr[];
const parseType = (v: string | null) => (CATEGORIES.includes(v as ProjectCategoryStr) ? (v as ProjectCategoryStr) : null);

/**
 * Client-side search + multi-tag filtering (AND semantics: a project must have
 * every selected tag). State is mirrored to the URL so filtered views are shareable.
 */
export function ProjectExplorer({ projects }: { projects: ProjectSummary[] }) {
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [selected, setSelected] = useState<string[]>(() => params.get("tags")?.split(",").filter(Boolean) ?? []);
  const presentTypes = useMemo(() => CATEGORIES.filter((c) => projects.some((p) => p.category === c)), [projects]);
  // Ignore a ?type= from the URL unless the type bar is shown and has that type, so a hidden filter never empties the list.
  const [type, setType] = useState<ProjectCategoryStr | null>(() => {
    const t = parseType(params.get("type"));
    return t && presentTypes.length > 1 && presentTypes.includes(t) ? t : null;
  });

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    projects.forEach((p) => p.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesQuery = !q || [p.title, p.summary, ...p.tags].some((s) => s.toLowerCase().includes(q));
      const matchesTags = selected.every((t) => p.tags.includes(t));
      return matchesQuery && matchesTags && (!type || p.category === type);
    });
  }, [projects, query, selected, type]);

  function sync(nextQuery: string, nextTags: string[], nextType: ProjectCategoryStr | null = type) {
    const sp = new URLSearchParams();
    if (nextType) sp.set("type", nextType);
    if (nextQuery) sp.set("q", nextQuery);
    if (nextTags.length) sp.set("tags", nextTags.join(","));
    const qs = sp.toString();
    // Native history API: Next.js keeps useSearchParams in sync, with no server round-trip.
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }

  const toggleTag = (tag: string) => {
    const next = selected.includes(tag) ? selected.filter((t) => t !== tag) : [...selected, tag];
    setSelected(next);
    sync(query, next);
  };

  const chooseType = (t: ProjectCategoryStr | null) => {
    setType(t);
    sync(query, selected, t);
  };

  const clear = () => {
    setQuery("");
    setSelected([]);
    setType(null);
    sync("", [], null);
  };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4">
        <label className="relative block">
          <span className="sr-only">Search projects</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              sync(e.target.value, selected);
            }}
            placeholder="Search by name, description or technology…"
            className="input py-2.5 pl-9"
          />
        </label>
        {presentTypes.length > 1 && (
          <div role="group" aria-label="Filter by project type" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <div className="inline-flex gap-1 rounded-full border border-border bg-surface p-1">
              {[null, ...presentTypes].map((t) => (
                <button
                  key={t ?? "all"}
                  type="button"
                  aria-pressed={type === t}
                  onClick={() => chooseType(t)}
                  className={cn("whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition", type === t ? "bg-accent text-accent-fg" : "text-muted hover:text-fg")}
                >
                  {t ? PROJECT_CATEGORY_LABELS[t] : "All types"}
                </button>
              ))}
            </div>
          </div>
        )}
        <div role="group" aria-label="Filter by technology" className="flex flex-wrap gap-2">
          {allTags.map((tag) => {
            const active = selected.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() => toggleTag(tag)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition",
                  active ? "border-accent bg-accent text-accent-fg" : "border-border bg-surface text-muted hover:border-accent/60 hover:text-fg",
                )}
              >
                {tag}
              </button>
            );
          })}
          {(selected.length > 0 || query || type) && (
            <button type="button" onClick={clear} className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-muted hover:text-fg">
              <X className="h-3 w-3" aria-hidden /> Clear filters
            </button>
          )}
        </div>
      </div>

      <p className="mb-4 text-sm text-muted" aria-live="polite">
        Showing {filtered.length} of {projects.length} projects
      </p>

      {filtered.length ? (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <li key={p.id} className="min-w-0"><ProjectCard project={p} /></li>
          ))}
        </ul>
      ) : (
        <div className="card p-10 text-center text-muted">No projects match your filters.</div>
      )}
    </div>
  );
}
