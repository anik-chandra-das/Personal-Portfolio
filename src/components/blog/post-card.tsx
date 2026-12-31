import Link from "next/link";
import { Clock } from "lucide-react";
import { formatDate } from "@/lib/utils";

export type PostSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  tags: string[];
  readingTime: number;
  publishedAt: Date | null;
};

export function PostCard({ post }: { post: PostSummary }) {
  return (
    <article className="card group relative flex h-full flex-col p-6 transition hover:border-accent/60 hover:shadow-lg">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
        {post.publishedAt && <time dateTime={new Date(post.publishedAt).toISOString()}>{formatDate(post.publishedAt)}</time>}
        <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden /> {post.readingTime} min read</span>
      </div>
      <h3 className="mt-3 text-lg font-semibold group-hover:text-accent">
        <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">{post.title}</Link>
      </h3>
      <p className="mt-2 flex-1 text-sm text-muted">{post.excerpt}</p>
      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Categories">
        {post.tags.map((t) => <li key={t} className="chip">{t}</li>)}
      </ul>
    </article>
  );
}
