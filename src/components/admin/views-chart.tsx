"use client";

import { useState } from "react";

export type DayPoint = { day: string; label: string; count: number };

/**
 * Single-series bar chart of daily page views: one hue (accent), thin bars with
 * rounded data-ends on the baseline, 2px gaps, recessive grid, hover tooltip,
 * and a visually-hidden table for screen readers.
 */
export function ViewsChart({ data }: { data: DayPoint[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.count));
  const niceMax = Math.ceil(max / 5) * 5 || 5;
  const ticks = [0, niceMax / 2, niceMax];

  return (
    <figure>
      <div className="relative h-48 pl-8">
        {/* Grid + y-axis labels */}
        {ticks.map((t) => (
          <div key={t} className="pointer-events-none absolute inset-x-0 pl-8" style={{ bottom: `${(t / niceMax) * 100}%` }}>
            <span className="absolute -top-2 left-0 w-6 text-right text-[10px] tabular-nums text-muted">{t}</span>
            <div className="border-t border-border/70" />
          </div>
        ))}
        <div className="relative flex h-full items-end gap-[2px]" onMouseLeave={() => setHover(null)}>
          {data.map((d, i) => (
            <div
              key={d.day}
              className="group relative flex h-full flex-1 items-end"
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              tabIndex={0}
              aria-label={`${d.label}: ${d.count} views`}
            >
              <div
                className="w-full rounded-t-[4px] bg-accent transition-opacity"
                style={{ height: `${(d.count / niceMax) * 100}%`, minHeight: d.count ? 2 : 0, opacity: hover === null || hover === i ? 1 : 0.45 }}
              />
              {hover === i && (
                <div role="tooltip" className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-surface px-2 py-1 text-xs shadow-md">
                  <span className="text-muted">{d.label}</span> · <span className="font-semibold tabular-nums">{d.count}</span> views
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex justify-between pl-8 text-[10px] text-muted" aria-hidden>
        <span>{data[0]?.label}</span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
      <figcaption className="sr-only">Daily page views for the last {data.length} days</figcaption>
      <table className="sr-only">
        <thead><tr><th>Day</th><th>Views</th></tr></thead>
        <tbody>{data.map((d) => <tr key={d.day}><td>{d.label}</td><td>{d.count}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}
