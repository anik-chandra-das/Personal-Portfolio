import { PROJECT_CATEGORY_LABELS } from "@/lib/student";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getProjectBySlug, getProjects } from "@/lib/data";
import { Markdown } from "@/components/markdown";
import { GithubIcon } from "@/components/ui/brand-icons";
import { ViewCount, ViewCountFallback } from "@/components/content/view-count";
import { DetailSkeleton } from "@/components/content/detail-skeleton";
import { ContentViewTracker } from "@/components/analytics/page-view-tracker";

export async function generateStaticParams() {
  const projects = await getProjects();
  // Cache Components requires at least one entry; the placeholder 404s.
  return projects.length ? projects.map((p) => ({ slug: p.slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = await getProjectBySlug((await params).slug);
  if (!project) return { title: "Project not found" };
  return {
    title: project.title,
    description: project.summary,
    openGraph: { title: project.title, description: project.summary, images: project.imageUrl ? [project.imageUrl] : undefined },
  };
}

// The shell renders instantly on navigation; only slug-dependent content waits
// on params, inside its own Suspense boundary.
export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <article className="container-page max-w-4xl py-12 sm:py-16">
      <Link href="/projects" className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" aria-hidden /> All projects
      </Link>
      <Suspense fallback={<DetailSkeleton />}>
        <ProjectDetails params={params} />
      </Suspense>
    </article>
  );
}

async function ProjectDetails({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  return (
    <>
      <ContentViewTracker type="project" slug={project.slug} />
      <header>
        <p className="chip-accent">{PROJECT_CATEGORY_LABELS[project.category]}</p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">{project.title}</h1>
        <p className="mt-4 text-lg text-muted">{project.summary}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer" className="btn-primary">
              <ExternalLink className="h-4 w-4" aria-hidden /> Live demo
            </a>
          )}
          {project.repoUrl && (
            <a href={project.repoUrl} target="_blank" rel="noreferrer" className="btn-outline">
              <GithubIcon className="h-4 w-4" /> Source code
            </a>
          )}
          <span className="text-sm text-muted">
            <Suspense fallback={<ViewCountFallback />}>
              <ViewCount type="project" slug={project.slug} />
            </Suspense>
          </span>
        </div>
        <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Technologies">
          {project.tags.map((t) => (
            <li key={t}>
              <Link href={`/projects?tags=${encodeURIComponent(t)}`} className="chip hover:border-accent hover:text-fg">{t}</Link>
            </li>
          ))}
        </ul>
      </header>

      {project.imageUrl && (
        <div className="relative mt-10 aspect-video overflow-hidden rounded-2xl border border-border">
          <Image src={project.imageUrl} alt={`${project.title} screenshot`} fill priority sizes="(min-width: 896px) 896px, 100vw" className="object-cover" />
        </div>
      )}

      <div className="mt-12 grid gap-10">
        <section aria-labelledby="overview">
          <h2 id="overview" className="mb-4 text-2xl font-semibold">Overview</h2>
          <Markdown>{project.description}</Markdown>
        </section>
        {project.architecture && (
          <section aria-labelledby="architecture" className="card p-6">
            <h2 id="architecture" className="mb-4 text-2xl font-semibold">Architecture</h2>
            <Markdown>{project.architecture}</Markdown>
          </section>
        )}
        {project.challenges && (
          <section aria-labelledby="challenges" className="card p-6">
            <h2 id="challenges" className="mb-4 text-2xl font-semibold">Challenges &amp; solutions</h2>
            <Markdown>{project.challenges}</Markdown>
          </section>
        )}
      </div>
    </>
  );
}
