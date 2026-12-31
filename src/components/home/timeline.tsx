"use client";

import { useState } from "react";
import { BadgeCheck, Briefcase, ChevronDown, GraduationCap, Trophy, Users, type LucideIcon } from "lucide-react";
import type { TimelineEntry } from "@prisma/client";
import { cn, formatMonthYear } from "@/lib/utils";
import {
  TIMELINE_FILTER_LABELS,
  TIMELINE_KIND_LABELS,
  availableTimelineFilters,
  matchesTimelineFilter,
  type TimelineFilter,
  type TimelineKindStr,
} from "@/lib/student";

const ICONS: Record<TimelineKindStr, LucideIcon> = {
  EDUCATION: GraduationCap,
  WORK: Briefcase,
  ACTIVITY: Users,
  AWARD: Trophy,
  CERTIFICATION: BadgeCheck,
};

function dateRange(e: TimelineEntry) {
  const start = formatMonthYear(e.startDate);
  if (e.kind === "AWARD" || e.kind === "CERTIFICATION") return start;
  return `${start} — ${e.endDate ? formatMonthYear(e.endDate) : "Present"}`;
}

export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  const [filter, setFilter] = useState<TimelineFilter>("ALL");
  const [open, setOpen] = useState<Set<string>>(() => new Set(entries[0] ? [entries[0].id] : []));
  const filters = availableTimelineFilters(entries.map((e) => e.kind));
  const visible = entries.filter((e) => matchesTimelineFilter(e.kind, filter));

  if (!entries.length) return <p className="text-muted">Nothing here yet.</p>;

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div>
      {filters.length > 2 && (
        <div role="group" aria-label="Filter journey" className="-mx-4 mb-8 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div className="inline-flex gap-1 rounded-full border border-border bg-surface p-1">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={cn(
                  "whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition",
                  filter === f ? "bg-accent text-accent-fg" : "text-muted hover:text-fg",
                )}
              >
                {TIMELINE_FILTER_LABELS[f]}
              </button>
            ))}
          </div>
        </div>
      )}

      <ol className="relative ml-4 border-l border-border sm:ml-5">
        {visible.map((e) => {
          const isOpen = open.has(e.id);
          const hasDetails = e.details.length > 0;
          const Icon = ICONS[e.kind];
          const panelId = `tl-${e.id}`;
          const body = (
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-muted">
                <span className="chip-accent">{TIMELINE_KIND_LABELS[e.kind]}</span>
                <span>{dateRange(e)}</span>
              </p>
              <h3 className="mt-2 text-lg font-semibold">{e.title}</h3>
              <p className="text-sm text-muted">
                {e.organization}
                {e.location ? ` · ${e.location}` : ""}
              </p>
              <p className="mt-2 text-sm leading-relaxed">{e.summary}</p>
            </div>
          );
          return (
            <li key={e.id} className="relative mb-5 pl-8 last:mb-0 sm:pl-10">
              <span className="absolute -left-4 top-5 grid h-8 w-8 place-items-center rounded-full border border-border bg-bg text-accent">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <div className="card p-5 transition hover:border-accent/40">
                {hasDetails ? (
                  <>
                    {/* The whole card toggles on click; the real (keyboard/screen-reader) control is the chevron button. */}
                    <div className="flex cursor-pointer items-start gap-4" onClick={() => toggle(e.id)}>
                      {body}
                      <button
                        type="button"
                        onClick={(ev) => { ev.stopPropagation(); toggle(e.id); }}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        className="btn-ghost -mr-2 -mt-1 h-9 w-9 shrink-0 rounded-lg p-0 text-muted"
                      >
                        <ChevronDown className={cn("h-5 w-5 transition-transform", isOpen && "rotate-180")} aria-hidden />
                        <span className="sr-only">{isOpen ? `Hide details for ${e.title}` : `Show details for ${e.title}`}</span>
                      </button>
                    </div>
                    <div id={panelId} inert={!isOpen} className={cn("grid transition-all duration-300", isOpen ? "mt-4 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                      <ul className="list-disc space-y-1.5 overflow-hidden pl-5 text-sm text-muted">
                        {e.details.map((d, i) => <li key={i}>{d}</li>)}
                      </ul>
                    </div>
                  </>
                ) : (
                  body
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
