import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "./prisma";
import { defaultProfile, type SiteProfile } from "@/config/site";

/**
 * Public, cached reads. Each function is tagged so admin mutations can call
 * `updateTag(TAGS.x)` and visitors immediately see fresh content, while every
 * other request is served from cache instead of hitting the database.
 */
export const TAGS = {
  projects: "projects",
  posts: "posts",
  skills: "skills",
  timeline: "timeline",
  profile: "profile",
} as const;

export type { SiteProfile };

/** The editable "about me" content. Falls back to defaults before the DB is seeded. */
export async function getProfile(): Promise<SiteProfile> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.profile);
  const row = await prisma.profile.findUnique({ where: { id: "main" } });
  if (!row) return defaultProfile;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, updatedAt, ...profile } = row;
  return profile;
}

export async function getProjects() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.projects);
  return prisma.project.findMany({
    where: { published: true },
    orderBy: [{ featured: "desc" }, { order: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      summary: true,
      imageUrl: true,
      tags: true,
      featured: true,
      category: true,
      liveUrl: true,
      repoUrl: true,
    },
  });
}

export async function getProjectBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.projects);
  return prisma.project.findFirst({ where: { slug, published: true } });
}

export async function getPosts() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.posts);
  return prisma.post.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      excerpt: true,
      coverUrl: true,
      tags: true,
      readingTime: true,
      publishedAt: true,
    },
  });
}

export async function getPostBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.posts);
  return prisma.post.findFirst({ where: { slug, published: true } });
}

export async function getSkills() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.skills);
  return prisma.skill.findMany({ orderBy: [{ category: "asc" }, { order: "asc" }, { name: "asc" }] });
}

export async function getTimeline() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.timeline);
  return prisma.timelineEntry.findMany({ orderBy: [{ startDate: "desc" }, { order: "asc" }] });
}
