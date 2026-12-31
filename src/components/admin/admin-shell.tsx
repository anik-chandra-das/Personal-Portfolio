"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ExternalLink, FolderGit2, History, Inbox, LayoutDashboard, LogOut, Menu, Newspaper, UserRound, Wrench, X } from "lucide-react";
import { logout } from "@/actions/auth";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/profile", label: "Profile & Resume", icon: UserRound },
  { href: "/admin/projects", label: "Projects", icon: FolderGit2 },
  { href: "/admin/posts", label: "Blog posts", icon: Newspaper },
  { href: "/admin/skills", label: "Skills", icon: Wrench },
  { href: "/admin/timeline", label: "Timeline", icon: History },
  { href: "/admin/messages", label: "Messages", icon: Inbox },
];

export function AdminShell({ user, unread, children }: { user: { name: string; email: string }; unread: number; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  const active = (href: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));

  const sidebar = (
    <nav aria-label="Admin" className="flex h-full flex-col gap-1 p-4">
      <Link href="/admin" className="mb-4 px-3 text-lg font-bold">Dashboard</Link>
      {NAV.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} aria-current={active(href) ? "page" : undefined}
          className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition", active(href) ? "bg-accent text-accent-fg" : "text-muted hover:bg-surface-2 hover:text-fg")}>
          <Icon className="h-4 w-4" aria-hidden /> {label}
          {href === "/admin/messages" && unread > 0 && (
            <span className={cn("ml-auto rounded-full px-2 text-xs", active(href) ? "bg-accent-fg/20" : "bg-accent text-accent-fg")}>{unread}</span>
          )}
        </Link>
      ))}
      <div className="mt-auto space-y-1 border-t border-border pt-4">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-fg">
          <ExternalLink className="h-4 w-4" aria-hidden /> View site
        </Link>
        <form action={logout}>
          <button type="submit" className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-fg">
            <LogOut className="h-4 w-4" aria-hidden /> Sign out
          </button>
        </form>
        <p className="truncate px-3 pt-2 text-xs text-muted">{user.email}</p>
      </div>
    </nav>
  );

  return (
    <div className="min-h-dvh bg-surface-2/50 lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh border-r border-border bg-surface lg:block">{sidebar}</aside>

      {/* Mobile top bar + drawer */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface px-4 lg:hidden">
        <button type="button" className="btn-ghost h-9 w-9 p-0" aria-label="Open admin menu" aria-expanded={open} onClick={() => setOpen(true)}>
          <Menu className="h-5 w-5" />
        </button>
        <span className="font-semibold">Admin</span>
        <ThemeToggle />
      </header>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-64 max-w-[85vw] bg-surface shadow-xl">
            <button type="button" className="btn-ghost absolute right-2 top-2 h-9 w-9 p-0" aria-label="Close admin menu" onClick={() => setOpen(false)}>
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </div>
        </div>
      )}

      <div className="min-w-0">
        <div className="hidden justify-end px-8 pt-4 lg:flex"><ThemeToggle /></div>
        <main className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:px-8 lg:pt-2">{children}</main>
      </div>
    </div>
  );
}
