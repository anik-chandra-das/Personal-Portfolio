import { Suspense } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AdminLoading } from "@/components/admin/admin-loading";
import { PageHeader } from "@/components/admin/form-ui";
import { PostForm } from "../post-form";

export const metadata = { title: "Edit post" };

// The header renders instantly; the post streams in inside Suspense so navigation never blocks on the database.
export default function EditPostPage({ params }: PageProps<"/admin/posts/[id]">) {
  return (
    <Suspense fallback={<><PageHeader title="Edit post" /><AdminLoading /></>}>
      <EditPost params={params} />
    </Suspense>
  );
}

async function EditPost({ params }: { params: PageProps<"/admin/posts/[id]">["params"] }) {
  const { id } = await params;
  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <>
      <PageHeader title={`Edit: ${post.title}`} />
      <PostForm post={post} />
    </>
  );
}
