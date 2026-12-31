"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PostCard, type PostSummary } from "./post-card";
import { cn } from "@/lib/utils";

export function PostList({ posts }: { posts: PostSummary[] }) {
  const params = useSearchParams();
  const [active, setActive] = useState<string | null>(params.get("tag"));

  const tags = useMemo(() => [...new Set(posts.flatMap((p) => p.tags))].sort(), [posts]);
  const visible = active ? posts.filter((p) => p.tags.includes(active)) : posts;

  const select = (tag: string | null) => {
    setActive(tag);
    window.history.replaceState(null, "", tag ? `?tag=${encodeURIComponent(tag)}` : window.location.pathname);
  };

  return (
    <div>
      <div role="group" aria-label="Filter by category" className="mb-8 flex flex-wrap gap-2">
        {[null, ...tags].map((t) => (
          <button
            key={t ?? "all"}
            type="button"
            aria-pressed={active === t}
            onClick={() => select(t)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition",
              active === t ? "border-accent bg-accent text-accent-fg" : "border-border bg-surface text-muted hover:text-fg",
            )}
          >
            {t ?? "All posts"}
          </button>
        ))}
      </div>
      {visible.length ? (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => <li key={p.id} className="min-w-0"><PostCard post={p} /></li>)}
        </ul>
      ) : (
        <div className="card p-10 text-center text-muted">No posts in this category yet.</div>
      )}
    </div>
  );
}
