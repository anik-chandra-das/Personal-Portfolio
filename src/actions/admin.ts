"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { TAGS } from "@/lib/data";
import { uploadImage, uploadPdf } from "@/lib/upload";
import { parseTags, readingTime, slugify } from "@/lib/utils";

export type FormState = { error?: string; fieldErrors?: Record<string, string>; ok?: boolean; message?: string };

const optionalUrl = z
  .string()
  .trim()
  .transform((v) => v || null)
  .pipe(z.url("Must be a valid URL").nullable());

const bool = z.preprocess((v) => v === "on" || v === "true", z.boolean());

function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0])] ??= issue.message;
  return { error: "Please fix the highlighted fields.", fieldErrors: out };
}

function isUniqueViolation(e: unknown) {
  return typeof e === "object" && e !== null && "code" in e && (e as { code: string }).code === "P2002";
}

async function handleImage(formData: FormData, field: string, folder: string, current: string | null) {
  if (formData.get(`${field}Remove`) === "on") return null;
  const file = formData.get(field);
  if (file instanceof File && file.size > 0) return uploadImage(file, folder);
  return current;
}

/* ───────────── Projects ───────────── */

const ProjectSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(120),
  slug: z.string().trim().max(80).optional(),
  summary: z.string().trim().min(10, "Summary should be at least 10 characters").max(300),
  description: z.string().trim().min(1, "Description is required"),
  architecture: z.string().trim().default(""),
  challenges: z.string().trim().default(""),
  liveUrl: optionalUrl,
  repoUrl: optionalUrl,
  tags: z.string().transform(parseTags),
  category: z.enum(["PERSONAL", "COURSE", "HACKATHON", "RESEARCH"]).default("PERSONAL"),
  featured: bool,
  published: bool,
  order: z.coerce.number().int().default(0),
});

export async function saveProject(id: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = ProjectSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fieldErrors(parsed.error);
  const { slug: rawSlug, ...data } = parsed.data;
  const slug = slugify(rawSlug || data.title);
  if (!slug) return { error: "Slug is invalid", fieldErrors: { slug: "Slug is invalid" } };

  try {
    const existing = id ? await prisma.project.findUnique({ where: { id }, select: { imageUrl: true } }) : null;
    const imageUrl = await handleImage(formData, "image", "projects", existing?.imageUrl ?? null);
    if (id) await prisma.project.update({ where: { id }, data: { ...data, slug, imageUrl } });
    else await prisma.project.create({ data: { ...data, slug, imageUrl } });
  } catch (e) {
    if (isUniqueViolation(e)) return { error: "A project with this slug already exists", fieldErrors: { slug: "Already in use" } };
    return { error: e instanceof Error ? e.message : "Failed to save project" };
  }
  updateTag(TAGS.projects);
  redirect("/admin/projects");
}

export async function deleteProject(id: string) {
  await requireAdmin();
  await prisma.project.delete({ where: { id } });
  updateTag(TAGS.projects);
}

/* ───────────── Posts ───────────── */

const PostSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(160),
  slug: z.string().trim().max(80).optional(),
  excerpt: z.string().trim().min(10, "Excerpt should be at least 10 characters").max(300),
  content: z.string().trim().min(1, "Content is required"),
  tags: z.string().transform(parseTags),
  published: bool,
});

export async function savePost(id: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = PostSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fieldErrors(parsed.error);
  const { slug: rawSlug, ...data } = parsed.data;
  const slug = slugify(rawSlug || data.title);
  if (!slug) return { error: "Slug is invalid", fieldErrors: { slug: "Slug is invalid" } };

  try {
    const existing = id ? await prisma.post.findUnique({ where: { id }, select: { coverUrl: true, publishedAt: true } }) : null;
    const coverUrl = await handleImage(formData, "cover", "posts", existing?.coverUrl ?? null);
    // Keep the original publish date when re-saving; set it the first time a post goes live.
    const publishedAt = data.published ? (existing?.publishedAt ?? new Date()) : (existing?.publishedAt ?? null);
    const values = { ...data, slug, coverUrl, publishedAt, readingTime: readingTime(data.content) };
    if (id) await prisma.post.update({ where: { id }, data: values });
    else await prisma.post.create({ data: values });
  } catch (e) {
    if (isUniqueViolation(e)) return { error: "A post with this slug already exists", fieldErrors: { slug: "Already in use" } };
    return { error: e instanceof Error ? e.message : "Failed to save post" };
  }
  updateTag(TAGS.posts);
  redirect("/admin/posts");
}

export async function deletePost(id: string) {
  await requireAdmin();
  await prisma.post.delete({ where: { id } });
  updateTag(TAGS.posts);
}

/* ───────────── Skills ───────────── */

const SkillSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(60),
  category: z.string().trim().min(1, "Category is required").max(40),
  level: z.enum(["COMFORTABLE", "LEARNING"], { error: "Choose a level" }),
  order: z.coerce.number().int().default(0),
});

export async function saveSkill(id: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = SkillSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fieldErrors(parsed.error);
  if (id) await prisma.skill.update({ where: { id }, data: parsed.data });
  else await prisma.skill.create({ data: parsed.data });
  updateTag(TAGS.skills);
  return { ok: true, message: id ? "Skill updated" : "Skill added" };
}

export async function deleteSkill(id: string) {
  await requireAdmin();
  await prisma.skill.delete({ where: { id } });
  updateTag(TAGS.skills);
}

/* ───────────── Timeline ───────────── */

const TimelineSchema = z
  .object({
    kind: z.enum(["WORK", "EDUCATION", "ACTIVITY", "AWARD", "CERTIFICATION"]),
    title: z.string().trim().min(1, "Title is required").max(120),
    organization: z.string().trim().min(1, "Organization is required").max(120),
    location: z.string().trim().max(120).transform((v) => v || null),
    startDate: z.coerce.date({ error: "Start date is required" }),
    endDate: z.string().transform((v) => (v ? new Date(v) : null)),
    summary: z.string().trim().min(1, "Summary is required").max(400),
    details: z.string().transform((v) => v.split("\n").map((l) => l.replace(/^[-*•]\s*/, "").trim()).filter(Boolean)),
    order: z.coerce.number().int().default(0),
  })
  .refine((d) => !d.endDate || d.endDate >= d.startDate, { message: "End date must be after start date", path: ["endDate"] });

export async function saveTimeline(id: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = TimelineSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fieldErrors(parsed.error);
  if (id) await prisma.timelineEntry.update({ where: { id }, data: parsed.data });
  else await prisma.timelineEntry.create({ data: parsed.data });
  updateTag(TAGS.timeline);
  redirect("/admin/timeline");
}

export async function deleteTimeline(id: string) {
  await requireAdmin();
  await prisma.timelineEntry.delete({ where: { id } });
  updateTag(TAGS.timeline);
}

/* ───────────── Messages ───────────── */

export async function setMessageRead(id: string, read: boolean) {
  await requireAdmin();
  await prisma.message.update({ where: { id }, data: { read } });
  refresh();
}

/** Marks a message read when it's opened. No refresh, so the open message doesn't vanish from the "Unread" view. */
export async function markMessageOpened(id: string) {
  await requireAdmin();
  await prisma.message.updateMany({ where: { id, read: false }, data: { read: true } });
}

export async function deleteMessage(id: string) {
  await requireAdmin();
  await prisma.message.delete({ where: { id } });
  refresh();
}

export async function markAllRead() {
  await requireAdmin();
  await prisma.message.updateMany({ where: { read: false }, data: { read: true } });
  refresh();
}

/* ───────────── Profile & resume ───────────── */

const lines = (v: string) => v.split("\n").map((l) => l.trim()).filter(Boolean);
const optionalText = (max: number) => z.string().trim().max(max).default("").transform((v) => v || null);

const ProfileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  initials: z.string().trim().min(1, "Initials are required").max(3, "Max 3 characters"),
  role: z.string().trim().min(1, "Role is required").max(80),
  roles: z.string().transform(lines),
  tagline: z.string().trim().min(10, "Tagline should be at least 10 characters").max(300),
  about: z.string().trim().min(10, "About should be at least 10 characters").max(3000),
  location: z.string().trim().max(80).transform((v) => v || null),
  email: z.email("Enter a valid email"),
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  twitterUrl: optionalUrl,
  openToWork: bool,
  university: optionalText(120),
  department: optionalText(80),
  degree: optionalText(120),
  currentSemester: optionalText(60),
  cgpa: optionalText(30),
  showCgpa: bool,
  expectedGraduation: optionalText(60),
  keyCourses: z.string().default("").transform(lines),
  researchInterests: z.string().default("").transform(lines),
  lookingFor: optionalText(160),
});

export async function saveProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = ProfileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fieldErrors(parsed.error);
  await prisma.profile.upsert({ where: { id: "main" }, update: parsed.data, create: { id: "main", ...parsed.data } });
  updateTag(TAGS.profile);
  return { ok: true, message: "Profile saved" };
}

export async function uploadResume(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const file = formData.get("resume");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a PDF file to upload" };
  if (!(await prisma.profile.findUnique({ where: { id: "main" }, select: { id: true } }))) {
    return { error: "Save your profile details first" };
  }
  try {
    const url = await uploadPdf(file, "resume");
    const fileName = file.name.replace(/[^\w.\- ]+/g, "").slice(0, 100) || "resume.pdf";
    await prisma.profile.update({ where: { id: "main" }, data: { resumeUrl: url, resumeFileName: fileName } });
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Upload failed" };
  }
  updateTag(TAGS.profile);
  return { ok: true, message: "Resume uploaded — it's now live on the site" };
}

export async function removeResume() {
  await requireAdmin();
  await prisma.profile.update({ where: { id: "main" }, data: { resumeUrl: null, resumeFileName: null } });
  updateTag(TAGS.profile);
}
