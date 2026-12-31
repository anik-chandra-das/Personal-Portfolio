import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Briefcase, GraduationCap, Mail } from "lucide-react";
import { getPosts, getProfile, getProjects, getSkills, getTimeline } from "@/lib/data";
import { Hero } from "@/components/home/hero";
import { Academics } from "@/components/home/academics";
import { Section, SectionSkeleton } from "@/components/ui/section";
import { Skills } from "@/components/home/skills";
import { Timeline } from "@/components/home/timeline";
import { ProjectCard } from "@/components/projects/project-card";
import { PostCard } from "@/components/blog/post-card";
import { GithubActivity } from "@/components/home/github-activity";
import { ContactForm } from "@/components/home/contact-form";

export default async function HomePage() {
  const [profile, skills, timeline, projects, posts] = await Promise.all([getProfile(), getSkills(), getTimeline(), getProjects(), getPosts()]);
  const featured = (projects.filter((p) => p.featured).length ? projects.filter((p) => p.featured) : projects).slice(0, 3);
  const seeAll = (href: string, label: string) => (
    <Link href={href} className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline">
      {label} <ArrowRight className="h-4 w-4" aria-hidden />
    </Link>
  );

  return (
    <>
      <Hero
        profile={profile}
        stats={[
          { label: "Projects", value: projects.length },
          { label: "Courses", value: profile.keyCourses.length },
          { label: "Skills", value: skills.length },
          { label: "Articles", value: posts.length },
        ]}
      />

      <Section id="about" eyebrow="About" title="About & academics">
        <Academics profile={profile} />
      </Section>

      {featured.length > 0 && (
        <Section id="projects" eyebrow="Work" title="Projects" description="Personal, course and hackathon projects I've built." action={seeAll("/projects", "All projects")} className="bg-surface-2/50">
          <ul className="grid gap-6 sm:grid-cols-2">
            {featured.map((p, i) => (
              <li key={p.id} className={i === 0 ? "min-w-0 sm:col-span-2" : "min-w-0"}><ProjectCard project={p} wide={i === 0} /></li>
            ))}
          </ul>
        </Section>
      )}

      <Section id="skills" eyebrow="Toolbox" title="Skills">
        <Skills skills={skills} />
      </Section>

      <Section id="journey" eyebrow="Journey" title="Education & experience" description="Education, experience, activities and awards." className="bg-surface-2/50">
        <Timeline entries={timeline} />
      </Section>

      <Section id="github" eyebrow="Code" title="GitHub activity" description="Live from the GitHub API.">
        <Suspense fallback={<SectionSkeleton rows={2} />}>
          <GithubActivity />
        </Suspense>
      </Section>

      {posts.length > 0 && (
        <Section id="blog" eyebrow="Writing" title="Latest articles" action={seeAll("/blog", "Read the blog")} className="bg-surface-2/50">
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.slice(0, 3).map((p) => <li key={p.id} className="min-w-0"><PostCard post={p} /></li>)}
          </ul>
        </Section>
      )}

      <Section id="contact" eyebrow="Contact" title="Get in touch" description="I usually reply within a couple of days.">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr]">
          <div className="grid content-start gap-4">
            <div className="card p-5">
              <h3 className="flex items-center gap-2 font-semibold"><Briefcase className="h-4 w-4 text-accent" aria-hidden /> Recruiters</h3>
              <p className="mt-1.5 text-sm text-muted">Internship or junior roles: I&apos;d love to hear about your team and how I can contribute.</p>
            </div>
            <div className="card p-5">
              <h3 className="flex items-center gap-2 font-semibold"><GraduationCap className="h-4 w-4 text-accent" aria-hidden /> Teachers</h3>
              <p className="mt-1.5 text-sm text-muted">Research, thesis supervision or course projects: I&apos;m happy to share more about my work.</p>
            </div>
            <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 px-1 font-medium hover:text-accent">
              <Mail className="h-4 w-4" aria-hidden /> {profile.email}
            </a>
          </div>
          <ContactForm />
        </div>
      </Section>
    </>
  );
}
