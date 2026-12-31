import { Suspense } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AdminLoading } from "@/components/admin/admin-loading";
import { PageHeader } from "@/components/admin/form-ui";
import { TimelineForm } from "../timeline-form";

export const metadata = { title: "Edit timeline entry" };

// The header renders instantly; the entry streams in inside Suspense so navigation never blocks on the database.
export default function EditTimelinePage({ params }: PageProps<"/admin/timeline/[id]">) {
  return (
    <Suspense fallback={<><PageHeader title="Edit timeline entry" /><AdminLoading /></>}>
      <EditTimeline params={params} />
    </Suspense>
  );
}

async function EditTimeline({ params }: { params: PageProps<"/admin/timeline/[id]">["params"] }) {
  const { id } = await params;
  const entry = await prisma.timelineEntry.findUnique({ where: { id } });
  if (!entry) notFound();
  return (
    <>
      <PageHeader title={`Edit: ${entry.title}`} />
      <TimelineForm entry={entry} />
    </>
  );
}
