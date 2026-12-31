import { Suspense } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AdminLoading } from "@/components/admin/admin-loading";
import { PageHeader } from "@/components/admin/form-ui";
import { ProjectForm } from "../project-form";

export const metadata = { title: "Edit project" };

// The header renders instantly; the project streams in inside Suspense so navigation never blocks on the database.
export default function EditProjectPage({ params }: PageProps<"/admin/projects/[id]">) {
  return (
    <Suspense fallback={<><PageHeader title="Edit project" /><AdminLoading /></>}>
      <EditProject params={params} />
    </Suspense>
  );
}

async function EditProject({ params }: { params: PageProps<"/admin/projects/[id]">["params"] }) {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) notFound();
  return (
    <>
      <PageHeader title={`Edit: ${project.title}`} />
      <ProjectForm project={project} />
    </>
  );
}
