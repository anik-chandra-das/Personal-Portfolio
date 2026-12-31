import { Suspense } from "react";
import { AdminLoading } from "@/components/admin/admin-loading";
import Link from "next/link";
import { Briefcase, GraduationCap, Pencil, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { deleteTimeline } from "@/actions/admin";
import { DeleteButton, PageHeader } from "@/components/admin/form-ui";
import { formatMonthYear } from "@/lib/utils";

export const metadata = { title: "Timeline" };

// The header renders instantly; data streams inside Suspense so navigations and
// server-action refreshes (updateTag/refresh) never block on the database.
export default function AdminTimelinePage() {
  return (
    <Suspense fallback={<><PageHeader title={"Experience & Education"} /><AdminLoading /></>}>
      <TimelineContent />
    </Suspense>
  );
}

async function TimelineContent() {
  const entries = await prisma.timelineEntry.findMany({ orderBy: [{ startDate: "desc" }, { order: "asc" }] });
  return (
    <>
      <PageHeader title="Experience & Education" description="Shown on the home page timeline and the generated resume." action={<Link href="/admin/timeline/new" className="btn-primary"><Plus className="h-4 w-4" aria-hidden /> Add entry</Link>} />
      {entries.length === 0 ? (
        <div className="card p-10 text-center text-muted">No entries yet.</div>
      ) : (
        <ul className="card divide-y divide-border">
          {entries.map((t) => {
            const Icon = t.kind === "WORK" ? Briefcase : GraduationCap;
            return (
              <li key={t.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <Icon className="hidden h-5 w-5 shrink-0 text-accent sm:block" aria-label={t.kind === "WORK" ? "Experience" : "Education"} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{t.title} · <span className="font-normal text-muted">{t.organization}</span></p>
                  <p className="text-xs text-muted">{formatMonthYear(t.startDate)} — {t.endDate ? formatMonthYear(t.endDate) : "Present"} · {t.details.length} detail{t.details.length === 1 ? "" : "s"}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/admin/timeline/${t.id}`} className="btn-outline px-3 py-1.5"><Pencil className="h-3.5 w-3.5" aria-hidden /> Edit</Link>
                  <DeleteButton action={deleteTimeline.bind(null, t.id)} label={`Delete ${t.title}`} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
