import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const Body = z.object({ type: z.enum(["project", "post"]), slug: z.string().min(1).max(120) });

// Increments the view counter for a published project or post.
export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const { type, slug } = parsed.data;
  const where = { slug, published: true };
  const data = { views: { increment: 1 } };
  const result =
    type === "project" ? await prisma.project.updateMany({ where, data }) : await prisma.post.updateMany({ where, data });
  return NextResponse.json({ ok: result.count > 0 });
}
