import Link from "next/link";
import { Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/brand-icons";
import type { SiteProfile } from "@/lib/data";
import { academicLine } from "@/lib/student";
import { CurrentYear } from "@/components/ui/current-year";

export function Footer({ profile }: { profile: SiteProfile }) {
  return (
    <footer className="no-print border-t border-border bg-surface/60">
      <div className="container-page flex flex-col gap-6 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold text-fg">{profile.name}</p>
          <p className="mt-1">{academicLine(profile)}</p>
          <p className="mt-3 text-xs">© <CurrentYear /> {profile.name}. Built with Next.js, PostgreSQL &amp; Prisma.</p>
        </div>
        <div className="flex items-center gap-1">
          {profile.githubUrl && (
            <a href={profile.githubUrl} target="_blank" rel="noreferrer" aria-label="GitHub" className="btn-ghost h-10 w-10 rounded-full p-0"><GithubIcon className="h-4 w-4" /></a>
          )}
          {profile.linkedinUrl && (
            <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="btn-ghost h-10 w-10 rounded-full p-0"><LinkedinIcon className="h-4 w-4" /></a>
          )}
          <a href={`mailto:${profile.email}`} aria-label="Email" className="btn-ghost h-10 w-10 rounded-full p-0"><Mail className="h-4 w-4" /></a>
          <Link href="/admin" className="ml-3 hover:text-fg">Admin</Link>
        </div>
      </div>
    </footer>
  );
}
