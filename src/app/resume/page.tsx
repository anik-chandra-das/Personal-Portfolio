import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { getProfile, getProjects, getSkills, getTimeline } from "@/lib/data";
import { siteUrl } from "@/config/site";
import { formatMonthYear } from "@/lib/utils";
import { PROJECT_CATEGORY_LABELS, academicLine, atAGlance, groupSkills } from "@/lib/student";
import { ThemeToggle } from "@/components/theme-toggle";
import { PrintButton } from "./print-button";

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  return { title: "Resume", description: `Resume of ${profile.name}, ${academicLine(profile)}` };
}

/**
 * If a PDF resume was uploaded from the dashboard, show it in an embedded viewer
 * with a download button. Otherwise render a resume generated from the same
 * database content as the site; print styles turn it into a clean PDF.
 */
export default async function ResumePage() {
  const [profile, timeline, skills, projects] = await Promise.all([getProfile(), getTimeline(), getSkills(), getProjects()]);

  if (profile.resumeUrl) {
    const fileName = profile.resumeFileName ?? "resume.pdf";
    return (
      <div className="flex min-h-dvh flex-col bg-surface-2">
        <div className="container-page flex flex-wrap items-center justify-between gap-3 py-4">
          <Link href="/" className="btn-ghost"><ArrowLeft className="h-4 w-4" aria-hidden /> Back to site</Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <a href={profile.resumeUrl} download={fileName} target="_blank" rel="noreferrer" className="btn-primary">
              <Download className="h-4 w-4" aria-hidden /> Download PDF
            </a>
          </div>
        </div>
        <main className="container-page flex flex-1 flex-col pb-6">
          <h1 className="sr-only">Resume of {profile.name}</h1>
          <object data={`${profile.resumeUrl}#view=FitH`} type="application/pdf" aria-label={`Resume of ${profile.name}`} className="min-h-[80dvh] w-full flex-1 rounded-xl border border-border bg-surface">
            {/* Fallback for browsers (often mobile) that can't display PDFs inline */}
            <div className="grid h-full place-items-center p-10 text-center">
              <div>
                <p className="mb-4 text-muted">Your browser can&apos;t display the PDF inline.</p>
                <a href={profile.resumeUrl} download={fileName} className="btn-primary"><Download className="h-4 w-4" aria-hidden /> Download resume</a>
              </div>
            </div>
          </object>
        </main>
      </div>
    );
  }

  const work = timeline.filter((t) => t.kind === "WORK");
  const education = timeline.filter((t) => t.kind === "EDUCATION");
  const extras = timeline.filter((t) => t.kind === "ACTIVITY" || t.kind === "AWARD" || t.kind === "CERTIFICATION");
  const skillGroups = groupSkills(skills);
  // Education entries already name the degree, so only show the profile's degree when there are none.
  const glance = atAGlance({ ...profile, location: null, degree: education.length ? null : profile.degree });

  return (
    <div className="min-h-dvh bg-surface-2 py-8 print:bg-white print:py-0">
      <div className="no-print container-page mb-6 flex max-w-4xl flex-wrap items-center justify-between gap-3">
        <Link href="/" className="btn-ghost"><ArrowLeft className="h-4 w-4" aria-hidden /> Back to site</Link>
        <div className="flex items-center gap-2"><ThemeToggle /><PrintButton /></div>
      </div>

      <main className="mx-auto w-full max-w-4xl bg-surface p-6 shadow-sm sm:rounded-2xl sm:p-12 print:max-w-none print:rounded-none print:p-0 print:text-black print:shadow-none">
        <header className="border-b border-border pb-6">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{profile.name}</h1>
          <p className="mt-1 text-lg text-accent print:text-black">{academicLine(profile)}</p>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted print:text-black">
            {profile.location && <span>{profile.location}</span>}
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <a href={siteUrl}>{siteUrl.replace(/^https?:\/\//, "")}</a>
            {profile.githubUrl && <a href={profile.githubUrl}>{profile.githubUrl.replace(/^https?:\/\//, "")}</a>}
            {profile.linkedinUrl && <a href={profile.linkedinUrl}>{profile.linkedinUrl.replace(/^https?:\/\/(www\.)?/, "")}</a>}
          </p>
          <p className="mt-4 text-sm leading-relaxed">{profile.tagline}</p>
        </header>

        {(glance.length > 0 || education.length > 0 || profile.keyCourses.length > 0) && (
        <ResumeSection title="Education">
          {glance.length > 0 && (
            <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
              {glance.map((g) => <span key={g.label}><span className="font-semibold">{g.label}:</span> {g.value}</span>)}
            </p>
          )}
          {education.map((e) => <Entry key={e.id} entry={e} />)}
          {profile.keyCourses.length > 0 && (
            <p className="text-sm"><span className="font-semibold">Key courses:</span> {profile.keyCourses.join(" · ")}</p>
          )}
        </ResumeSection>
        )}

        {profile.researchInterests.length > 0 && (
          <ResumeSection title="Research interests">
            <p className="text-sm">{profile.researchInterests.join(" · ")}</p>
          </ResumeSection>
        )}

        {projects.length > 0 && (
          <ResumeSection title="Projects">
            <ul className="space-y-3 text-sm">
              {projects.slice(0, 4).map((p) => (
                <li key={p.id} className="break-inside-avoid">
                  <span className="font-semibold">{p.title}</span>
                  <span className="text-muted print:text-black"> ({PROJECT_CATEGORY_LABELS[p.category]})</span> — {p.summary}
                  <span className="block text-xs text-muted print:text-black">{p.tags.join(", ")}</span>
                </li>
              ))}
            </ul>
          </ResumeSection>
        )}

        {work.length > 0 && (
          <ResumeSection title="Experience">
            {work.map((e) => <Entry key={e.id} entry={e} />)}
          </ResumeSection>
        )}

        {extras.length > 0 && (
          <ResumeSection title="Activities, awards & certifications">
            {extras.map((e) => <Entry key={e.id} entry={e} />)}
          </ResumeSection>
        )}

        {skillGroups.length > 0 && (
          <ResumeSection title="Skills">
            <dl className="grid gap-2 text-sm sm:grid-cols-[10rem_1fr]">
              {skillGroups.map((g) => (
                <div key={g.category} className="contents">
                  <dt className="font-semibold">{g.category}</dt>
                  <dd className="text-muted print:text-black">
                    {g.comfortable.join(" · ")}
                    {g.learning.length > 0 && <span>{g.comfortable.length ? " · " : ""}Learning: {g.learning.join(", ")}</span>}
                  </dd>
                </div>
              ))}
            </dl>
          </ResumeSection>
        )}
      </main>
    </div>
  );
}

function ResumeSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 break-inside-avoid-page">
      <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-accent print:text-black">{title}</h2>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

function Entry({ entry: e }: { entry: Awaited<ReturnType<typeof getTimeline>>[number] }) {
  return (
    <div className="break-inside-avoid">
      <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
        <h3 className="font-semibold">{e.title} · <span className="font-normal">{e.organization}</span></h3>
        <p className="shrink-0 text-xs text-muted print:text-black">
          {e.kind === "AWARD" || e.kind === "CERTIFICATION"
            ? formatMonthYear(e.startDate)
            : `${formatMonthYear(e.startDate)} – ${e.endDate ? formatMonthYear(e.endDate) : "Present"}`}
        </p>
      </div>
      {e.details.length > 0 && (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted print:text-black">
          {e.details.map((d, i) => <li key={i}>{d}</li>)}
        </ul>
      )}
    </div>
  );
}
