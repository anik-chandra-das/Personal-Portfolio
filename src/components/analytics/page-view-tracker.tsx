"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Records one page view per path per browser session. */
export function PageViewTracker() {
  const pathname = usePathname();
  useEffect(() => {
    const key = `pv:${pathname}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    const body = JSON.stringify({ path: pathname });
    if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }))) {
      fetch("/api/track", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
    }
  }, [pathname]);
  return null;
}

/** Increments a project's or post's view counter once per session. */
export function ContentViewTracker({ type, slug }: { type: "project" | "post"; slug: string }) {
  useEffect(() => {
    const key = `cv:${type}:${slug}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    fetch("/api/views", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type, slug }),
      keepalive: true,
    }).catch(() => {});
  }, [type, slug]);
  return null;
}
