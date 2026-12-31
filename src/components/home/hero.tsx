import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import type { SiteProfile } from "@/lib/data";
import { academicLine, atAGlance } from "@/lib/student";
import { GithubIcon, LinkedinIcon } from "@/components/ui/brand-icons";

export type HeroStat = { label: string; value: number };

export function Hero({ profile, stats }: { profile: SiteProfile; stats: HeroStat[] }) {
  const shownStats = stats.filter((s) => s.value > 0);

  return (
    <section className="relative overflow-hidden border-b border-border">
      {/* Soft indigo glow behind the hero */}
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[28rem] w-[56rem] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" />
      <div className="container-page grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.5fr_1fr] lg:items-center lg:gap-16">
        <div>
          {profile.openToWork && (
            <p className="mb-6 inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-border bg-surface px-3 py-1.5 text-xs shadow-sm">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="font-semibold">Looking for internships</span>
              {profile.lookingFor && <span className="text-muted">· {profile.lookingFor}</span>}
            </p>
          )}

          <p className="mb-3 text-sm font-semibold text-accent">{academicLine(profile)}</p>
          <h1 className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-6xl">{profile.name}</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{profile.tagline}</p>

          {profile.roles.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Focus areas">
              {profile.roles.map((r) => <li key={r} className="chip-accent">{r}</li>)}
            </ul>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/projects" className="btn-primary rounded-xl px-5 py-2.5 shadow-sm shadow-accent/20">
              View projects <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            {profile.resumeUrl ? (
              <a href={profile.resumeUrl} download={profile.resumeFileName ?? "resume.pdf"} target="_blank" rel="noreferrer" className="btn-outline rounded-xl px-5 py-2.5">
                <FileText className="h-4 w-4" aria-hidden /> Resume
              </a>
            ) : (
              <Link href="/resume" className="btn-outline rounded-xl px-5 py-2.5">
                <FileText className="h-4 w-4" aria-hidden /> Resume
              </Link>
            )}
            <span className="flex items-center gap-1">
              {profile.githubUrl && <a href={profile.githubUrl} target="_blank" rel="noreferrer" aria-label="GitHub profile" className="btn-ghost h-10 w-10 rounded-xl p-0"><GithubIcon className="h-5 w-5" /></a>}
              {profile.linkedinUrl && <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" aria-label="LinkedIn profile" className="btn-ghost h-10 w-10 rounded-xl p-0"><LinkedinIcon className="h-5 w-5" /></a>}
            </span>
          </div>
        </div>

        <ProfileCard profile={profile} />
      </div>

      {shownStats.length > 0 && (
        <div className="border-t border-border bg-surface">
          <dl className="container-page grid grid-cols-2 sm:grid-cols-4">
            {shownStats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse py-6 sm:border-l sm:border-border sm:px-6 sm:first:border-l-0 sm:first:pl-0">
                <dd className="text-3xl font-bold tracking-tight tabular-nums">{s.value}</dd>
                <dt className="mt-1 text-sm text-muted">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}

/** The academic facts teachers and recruiters look for first. */
function ProfileCard({ profile }: { profile: SiteProfile }) {
  const rows = atAGlance(profile);
  const sub = [profile.department, profile.currentSemester?.trim()].filter(Boolean).join(" · ") || profile.role;
  return (
    <aside aria-label="At a glance" className="card w-full p-6 sm:p-7 lg:max-w-sm lg:justify-self-end">
      <div className="flex items-center gap-4">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-accent text-lg font-bold text-accent-fg">{profile.initials}</span>
        <div className="min-w-0">
          <p className="truncate font-semibold">{profile.name}</p>
          <p className="truncate text-sm text-muted">{profile.university ? `${sub} · ${profile.university}` : sub}</p>
        </div>
      </div>
      {rows.length > 0 && (
        <dl className="mt-6 divide-y divide-border border-t border-border">
          {rows.map((r) => (
            <div key={r.label} className="flex items-baseline justify-between gap-4 py-3 last:pb-0">
              <dt className="text-sm text-muted">{r.label}</dt>
              <dd className="text-right text-sm font-semibold">{r.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </aside>
  );
}
