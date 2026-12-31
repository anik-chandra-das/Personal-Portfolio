import { Suspense } from "react";
import { AdminLoading } from "@/components/admin/admin-loading";
import Link from "next/link";
import { Clock, Eye, Pencil, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { deletePost } from "@/actions/admin";
import { DeleteButton, PageHeader } from "@/components/admin/form-ui";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Blog posts" };

// The header renders instantly; data streams inside Suspense so navigations and
// server-action refreshes (updateTag/refresh) never block on the database.
export default function AdminPostsPage() {
  return (
    <Suspense fallback={<><PageHeader title={"Blog posts"} /><AdminLoading /></>}>
      <PostsContent />
    </Suspense>
  );
}

async function PostsContent() {
  const posts = await prisma.post.findMany({ orderBy: [{ published: "asc" }, { publishedAt: "desc" }, { createdAt: "desc" }] });
  return (
    <>
      <PageHeader title="Blog posts" description={`${posts.filter((p) => p.published).length} published · ${posts.filter((p) => !p.published).length} drafts`} action={<Link href="/admin/posts/new" className="btn-primary"><Plus className="h-4 w-4" aria-hidden /> New post</Link>} />
      {posts.length === 0 ? (
        <div className="card p-10 text-center text-muted">No posts yet. Write your first article.</div>
      ) : (
        <ul className="card divide-y divide-border">
          {posts.map((p) => (
            <li key={p.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-medium">{p.title}{!p.published && <span className="chip">Draft</span>}</p>
                <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted">
                  <span>{p.publishedAt ? formatDate(p.publishedAt) : "Unpublished"}</span>
                  <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" aria-hidden /> {p.readingTime} min</span>
                  <span>{p.tags.join(", ")}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs tabular-nums text-muted"><Eye className="h-3.5 w-3.5" aria-hidden /> {p.views}</span>
                <Link href={`/admin/posts/${p.id}`} className="btn-outline px-3 py-1.5"><Pencil className="h-3.5 w-3.5" aria-hidden /> Edit</Link>
                <DeleteButton action={deletePost.bind(null, p.id)} label={`Delete ${p.title}`} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
