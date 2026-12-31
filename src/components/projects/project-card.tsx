import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Star } from "lucide-react";
import { PROJECT_CATEGORY_LABELS, type ProjectCategoryStr } from "@/lib/student";

export type ProjectSummary = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  imageUrl: string | null;
  tags: string[];
  featured: boolean;
  category: ProjectCategoryStr;
};

const initialsOf = (title: string) =>
  title.split(/\s+/).filter((w) => /^[\p{L}\p{N}]/u.test(w)).map((w) => w[0].toUpperCase()).join("").slice(0, 3);

export function ProjectCard({ project, wide = false }: { project: ProjectSummary; wide?: boolean }) {
  return (
    <article className={`card group relative flex h-full overflow-hidden ${wide ? "flex-col md:grid md:grid-cols-[1.1fr_1fr]" : "flex-col"} transition hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-lg focus-within:ring-2 focus-within:ring-accent`}>
      <div className={`relative w-full overflow-hidden bg-accent-soft ${wide ? "aspect-[16/9] md:aspect-auto md:min-h-80" : "aspect-[16/9]"}`}>
        {project.imageUrl ? (
          <Image src={project.imageUrl} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-accent-soft to-surface-2">
            <span className={`font-bold tracking-tight text-accent/70 ${wide ? "text-7xl" : "text-5xl"}`}>{initialsOf(project.title)}</span>
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-bg/90 px-2.5 py-0.5 text-xs font-medium backdrop-blur">
          {PROJECT_CATEGORY_LABELS[project.category]}
        </span>
        {project.featured && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-bg/90 px-2 py-0.5 text-xs font-medium backdrop-blur">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden /> Featured
          </span>
        )}
      </div>
      <div className={`flex flex-1 flex-col ${wide ? "p-6 sm:p-8" : "p-5"}`}>
        {wide && <p className="mb-2 text-sm font-semibold text-accent">Featured project</p>}
        <h3 className={`flex items-start justify-between gap-2 ${wide ? "text-2xl font-bold tracking-tight sm:text-3xl" : "text-lg font-semibold"}`}>
          {/* Stretched link makes the whole card clickable while staying a single tab stop. */}
          <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {project.title}
          </Link>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-muted transition group-hover:text-accent" aria-hidden />
        </h3>
        <p className={`mt-3 flex-1 leading-relaxed text-muted ${wide ? "text-base" : "text-sm"}`}>{project.summary}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
          {project.tags.map((t) => <li key={t} className="chip">{t}</li>)}
        </ul>
      </div>
    </article>
  );
}
