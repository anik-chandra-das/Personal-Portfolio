"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/utils";

function Tabs() {
  const unreadOnly = useSearchParams().get("filter") === "unread";
  const tabs = [
    { href: "/admin/messages", label: "All", active: !unreadOnly },
    { href: "/admin/messages?filter=unread", label: "Unread", active: unreadOnly },
  ];
  return (
    <nav aria-label="Filter messages" className="mb-4 inline-flex rounded-lg border border-border bg-surface p-1 text-sm">
      {tabs.map((t) => (
        <Link key={t.href} href={t.href} aria-current={t.active ? "page" : undefined}
          className={cn("rounded-md px-3 py-1.5 font-medium", t.active ? "bg-accent text-accent-fg" : "text-muted hover:text-fg")}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

export function MessageFilterTabs() {
  return (
    <Suspense fallback={<div className="mb-4 h-10 w-40 rounded-lg bg-surface-2" />}>
      <Tabs />
    </Suspense>
  );
}
