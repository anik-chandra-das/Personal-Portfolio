import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s | Admin" }, robots: { index: false } };

async function AuthGate({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  const unread = await prisma.message.count({ where: { read: false } });
  return <AdminShell user={session} unread={unread}>{children}</AdminShell>;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="grid min-h-dvh place-items-center text-muted">Loading dashboard…</div>}>
      <AuthGate>{children}</AuthGate>
    </Suspense>
  );
}
