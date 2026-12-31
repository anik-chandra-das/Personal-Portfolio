import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const Body = z.object({ path: z.string().startsWith("/").max(200) });

// Aggregated page-view counter: one row per (path, UTC day).
export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const path = parsed.data.path.split("?")[0];
  if (path.startsWith("/admin") || path.startsWith("/api")) return NextResponse.json({ ok: false });

  const now = new Date();
  const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  await prisma.pageView.upsert({
    where: { path_day: { path, day } },
    create: { path, day, count: 1 },
    update: { count: { increment: 1 } },
  });
  return NextResponse.json({ ok: true });
}
