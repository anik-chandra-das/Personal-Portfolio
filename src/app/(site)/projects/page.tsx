import type { Metadata } from "next";
import { Suspense } from "react";
import { getProjects } from "@/lib/data";
import { Section } from "@/components/ui/section";
import { ProjectExplorer } from "@/components/projects/project-explorer";
import { ProjectCard } from "@/components/projects/project-card";

export const metadata: Metadata = {
  title: "Projects",
  description: "A selection of things I've designed and built.",
};

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <Section eyebrow="Portfolio" title="Projects" description="Personal, course, hackathon and research projects. Filter by type, or pick technologies to narrow the list.">
      {/* The explorer reads the URL, so it streams in; the fallback is a full, static grid. */}
      <Suspense
        fallback={
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <li key={p.id} className="min-w-0"><ProjectCard project={p} /></li>
            ))}
          </ul>
        }
      >
        <ProjectExplorer projects={projects} />
      </Suspense>
    </Section>
  );
}
