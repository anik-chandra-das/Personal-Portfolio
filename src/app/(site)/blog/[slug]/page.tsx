import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Clock } from "lucide-react";
import { getPostBySlug, getPosts } from "@/lib/data";
import { Markdown } from "@/components/markdown";
import { formatDate } from "@/lib/utils";
import { ViewCount, ViewCountFallback } from "@/components/content/view-count";
import { DetailSkeleton } from "@/components/content/detail-skeleton";
import { ContentViewTracker } from "@/components/analytics/page-view-tracker";

export async function generateStaticParams() {
  const posts = await getPosts();
  // Cache Components requires at least one entry; the placeholder 404s.
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await getPostBySlug((await params).slug);
  if (!post) return { title: "Post not found" };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { type: "article", title: post.title, description: post.excerpt, publishedTime: post.publishedAt?.toISOString(), tags: post.tags },
  };
}

// The shell renders instantly on navigation; only slug-dependent content waits
// on params, inside its own Suspense boundary.
export default function PostPage({ params }: PageProps<"/blog/[slug]">) {
  return (
    <article className="container-page max-w-3xl py-12 sm:py-16">
      <Link href="/blog" className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" aria-hidden /> All posts
      </Link>
      <Suspense fallback={<DetailSkeleton />}>
        <PostDetails params={params} />
      </Suspense>
    </article>
  );
}

async function PostDetails({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  return (
    <>
      <ContentViewTracker type="post" slug={post.slug} />
      <header className="mb-10">
        <ul className="mb-4 flex flex-wrap gap-1.5" aria-label="Categories">
          {post.tags.map((t) => (
            <li key={t}><Link href={`/blog?tag=${encodeURIComponent(t)}`} className="chip hover:border-accent hover:text-fg">{t}</Link></li>
          ))}
        </ul>
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{post.title}</h1>
        <p className="mt-4 text-lg text-muted">{post.excerpt}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
          {post.publishedAt && <time dateTime={post.publishedAt.toISOString()}>{formatDate(post.publishedAt, { year: "numeric", month: "long", day: "numeric" })}</time>}
          <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" aria-hidden /> {post.readingTime} min read</span>
          <Suspense fallback={<ViewCountFallback />}>
            <ViewCount type="post" slug={post.slug} />
          </Suspense>
        </div>
      </header>
      {post.coverUrl && (
        <div className="relative mb-10 aspect-video overflow-hidden rounded-2xl border border-border">
          <Image src={post.coverUrl} alt="" fill priority sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
        </div>
      )}
      <Markdown>{post.content}</Markdown>
    </>
  );
}
