import type { Metadata } from "next";
import { Suspense } from "react";
import { getPosts } from "@/lib/data";
import { Section } from "@/components/ui/section";
import { PostList } from "@/components/blog/post-list";
import { PostCard } from "@/components/blog/post-card";

export const metadata: Metadata = {
  title: "Blog",
  description: "Technical articles on web development, databases and software design.",
};

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <Section eyebrow="Writing" title="Blog" description="Notes and deep-dives on what I'm building and learning.">
      <Suspense
        fallback={
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => <li key={p.id} className="min-w-0"><PostCard post={p} /></li>)}
          </ul>
        }
      >
        <PostList posts={posts} />
      </Suspense>
    </Section>
  );
}
