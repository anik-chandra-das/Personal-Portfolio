import { connection } from "next/server";
import { Eye } from "lucide-react";
import { prisma } from "@/lib/prisma";

/** Live (uncached) view counter — render inside <Suspense>. */
export async function ViewCount({ type, slug }: { type: "project" | "post"; slug: string }) {
  await connection();
  const row =
    type === "project"
      ? await prisma.project.findUnique({ where: { slug }, select: { views: true } })
      : await prisma.post.findUnique({ where: { slug }, select: { views: true } });
  const views = row?.views ?? 0;
  return (
    <span className="inline-flex items-center gap-1.5">
      <Eye className="h-4 w-4" aria-hidden /> {views.toLocaleString("en-US")} {views === 1 ? "view" : "views"}
    </span>
  );
}

export function ViewCountFallback() {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Eye className="h-4 w-4" aria-hidden /> <span className="inline-block h-3 w-12 animate-pulse rounded bg-surface-2" />
    </span>
  );
}
