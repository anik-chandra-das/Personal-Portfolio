"use client";

import { useState } from "react";
import { Markdown } from "@/components/markdown";
import { cn } from "@/lib/utils";

/**
 * Markdown textarea with a live preview. Side-by-side on large screens;
 * Write/Preview tabs on small screens so nothing overflows.
 */
export function MarkdownEditor({ name, defaultValue = "", rows = 14, onChange, error }: { name: string; defaultValue?: string; rows?: number; onChange?: (v: string) => void; error?: boolean }) {
  const [value, setValue] = useState(defaultValue);
  const [tab, setTab] = useState<"write" | "preview">("write");

  return (
    <div>
      <div className="mb-2 flex gap-1 lg:hidden" role="tablist" aria-label="Editor mode">
        {(["write", "preview"] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={cn("rounded-md px-3 py-1 text-xs font-medium capitalize", tab === t ? "bg-accent text-accent-fg" : "text-muted hover:bg-surface-2")}>
            {t}
          </button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <textarea
          id={name}
          name={name}
          rows={rows}
          value={value}
          aria-invalid={error}
          onChange={(e) => { setValue(e.target.value); onChange?.(e.target.value); }}
          className={cn("input min-h-64 resize-y font-mono text-[13px] leading-relaxed", tab === "preview" && "hidden lg:block")}
          placeholder="Write in Markdown — **bold**, `code`, ```ts fenced blocks```, tables, lists…"
        />
        <div className={cn("min-h-64 overflow-auto rounded-lg border border-border bg-bg p-4", tab === "write" && "hidden lg:block")} aria-label="Live preview">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-muted">Live preview</p>
          {value.trim() ? <Markdown className="prose-sm">{value}</Markdown> : <p className="text-sm text-muted">Nothing to preview yet.</p>}
        </div>
      </div>
    </div>
  );
}
