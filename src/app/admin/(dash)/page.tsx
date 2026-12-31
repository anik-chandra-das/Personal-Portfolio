import Link from "next/link";
import { connection } from "next/server";
import { Eye, FolderGit2, Inbox, Newspaper, TrendingUp } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/form-ui";
import { ViewsChart, type DayPoint } from "@/components/admin/views-chart";
import { formatDate } from "@/lib/utils";

const DAYS = 14;

async function getAnalytics() {
  // Analytics are per-request: opt out of prerendering before reading the clock.
  await connection();
  const now = new Date();
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const since = new Date(today.getTime() - (DAYS - 1) * 86_400_000);

  const [total, daily, topPages, topProject, topPost, unread, totalMessages, projectCount, postCount, draftCount] = await Promise.all([
    prisma.pageView.aggregate({ _sum: { count: true } }),
    prisma.pageView.groupBy({ by: ["day"], where: { day: { gte: since } }, _sum: { count: true } }),
    prisma.pageView.groupBy({ by: ["path"], _sum: { count: true }, orderBy: { _sum: { count: "desc" } }, take: 5 }),
    prisma.project.findFirst({ orderBy: { views: "desc" }, select: { title: true, slug: true, views: true } }),
    prisma.post.findFirst({ orderBy: { views: "desc" }, select: { title: true, slug: true, views: true } }),
    prisma.message.count({ where: { read: false } }),
    prisma.message.count(),
    prisma.project.count(),
    prisma.post.count({ where: { published: true } }),
    prisma.post.count({ where: { published: false } }),
  ]);

  const byDay = new Map(daily.map((d) => [d.day.toISOString().slice(0, 10), d._sum.count ?? 0]));
  const series: DayPoint[] = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(since.getTime() + i * 86_400_000);
    const key = d.toISOString().slice(0, 10);
    return { day: key, label: formatDate(d, { month: "short", day: "numeric" }), count: byDay.get(key) ?? 0 };
  });
  const last14 = series.reduce((s, d) => s + d.count, 0);

  return { totalViews: total._sum.count ?? 0, last14, series, topPages, topProject, topPost, unread, totalMessages, projectCount, postCount, draftCount };
}

export default async function DashboardPage() {
  const a = await getAnalytics();
  const stats = [
    { label: "Total page views", value: a.totalViews.toLocaleString("en-US"), sub: `${a.last14.toLocaleString("en-US")} in the last ${DAYS} days`, icon: Eye },
    { label: "Unread messages", value: a.unread, sub: `${a.totalMessages} total`, icon: Inbox, href: "/admin/messages" },
    { label: "Projects", value: a.projectCount, sub: "in the showcase", icon: FolderGit2, href: "/admin/projects" },
    { label: "Published posts", value: a.postCount, sub: `${a.draftCount} draft${a.draftCount === 1 ? "" : "s"}`, icon: Newspaper, href: "/admin/posts" },
  ];

  return (
    <>
      <PageHeader title="Overview" description="Traffic and content at a glance." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, sub, icon: Icon, href }) => {
          const body = (
            <>
              <div className="flex items-center justify-between text-sm text-muted">{label}<Icon className="h-4 w-4" aria-hidden /></div>
              <p className="mt-2 text-3xl font-bold tabular-nums">{value}</p>
              <p className="mt-1 text-xs text-muted">{sub}</p>
            </>
          );
          return href ? (
            <Link key={label} href={href} className="card p-5 transition hover:border-accent/60">{body}</Link>
          ) : (
            <div key={label} className="card p-5">{body}</div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2" aria-labelledby="traffic">
          <h2 id="traffic" className="mb-4 font-semibold">Page views · last {DAYS} days</h2>
          <ViewsChart data={a.series} />
        </section>

        <section className="card p-5" aria-labelledby="top-content">
          <h2 id="top-content" className="mb-4 flex items-center gap-2 font-semibold"><TrendingUp className="h-4 w-4" aria-hidden /> Top content</h2>
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted">Most-viewed project</dt>
              <dd className="mt-1">
                {a.topProject ? (
                  <Link href={`/projects/${a.topProject.slug}`} target="_blank" className="font-medium hover:text-accent">{a.topProject.title}</Link>
                ) : "—"}
                {a.topProject && <span className="ml-2 tabular-nums text-muted">{a.topProject.views} views</span>}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted">Most-viewed post</dt>
              <dd className="mt-1">
                {a.topPost ? (
                  <Link href={`/blog/${a.topPost.slug}`} target="_blank" className="font-medium hover:text-accent">{a.topPost.title}</Link>
                ) : "—"}
                {a.topPost && <span className="ml-2 tabular-nums text-muted">{a.topPost.views} views</span>}
              </dd>
            </div>
          </dl>
          <h3 className="mb-2 mt-6 text-xs uppercase tracking-wide text-muted">Top pages</h3>
          {a.topPages.length ? (
            <ol className="space-y-1.5 text-sm">
              {a.topPages.map((p) => (
                <li key={p.path} className="flex justify-between gap-3">
                  <span className="truncate font-mono text-xs">{p.path}</span>
                  <span className="tabular-nums text-muted">{p._sum.count}</span>
                </li>
              ))}
            </ol>
          ) : <p className="text-sm text-muted">No traffic recorded yet.</p>}
        </section>
      </div>
    </>
  );
}
