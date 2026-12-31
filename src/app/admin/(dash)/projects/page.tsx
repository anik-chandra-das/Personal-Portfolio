import { Suspense } from "react";
import { AdminLoading } from "@/components/admin/admin-loading";
import Link from "next/link";
import { Eye, Pencil, Plus, Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { deleteProject } from "@/actions/admin";
import { DeleteButton, PageHeader } from "@/components/admin/form-ui";

export const metadata = { title: "Projects" };

// The header renders instantly; data streams inside Suspense so navigations and
// server-action refreshes (updateTag/refresh) never block on the database.
export default function AdminProjectsPage() {
  return (
    <Suspense fallback={<><PageHeader title={"Projects"} /><AdminLoading /></>}>
      <ProjectsContent />
    </Suspense>
  );
}

async function ProjectsContent() {
  const projects = await prisma.project.findMany({ orderBy: [{ order: "asc" }, { createdAt: "desc" }] });
  return (
    <>
      <PageHeader title="Projects" description={`${projects.length} total`} action={<Link href="/admin/projects/new" className="btn-primary"><Plus className="h-4 w-4" aria-hidden /> New project</Link>} />
      {projects.length === 0 ? (
        <div className="card p-10 text-center text-muted">No projects yet. Create your first one.</div>
      ) : (
        <ul className="card divide-y divide-border">
          {projects.map((p) => (
            <li key={p.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  {p.title}
                  {p.featured && <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-label="Featured" />}
                  {!p.published && <span className="chip">Draft</span>}
                </p>
                <p className="truncate text-sm text-muted">{p.summary}</p>
                <p className="mt-1 text-xs text-muted">/{p.slug} · {p.tags.join(", ")}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs tabular-nums text-muted"><Eye className="h-3.5 w-3.5" aria-hidden /> {p.views}</span>
                <Link href={`/admin/projects/${p.id}`} className="btn-outline px-3 py-1.5"><Pencil className="h-3.5 w-3.5" aria-hidden /> Edit</Link>
                <DeleteButton action={deleteProject.bind(null, p.id)} label={`Delete ${p.title}`} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
