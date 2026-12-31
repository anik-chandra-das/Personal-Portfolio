import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-surface-2 px-4">
      <div className="card w-full max-w-sm p-8 shadow-sm">
        <h1 className="text-2xl font-bold">Admin sign in</h1>
        <p className="mt-1 text-sm text-muted">Manage projects, posts, skills and messages.</p>
        <Suspense>
          <LoginForm />
        </Suspense>
        <Link href="/" className="mt-6 block text-center text-sm text-muted hover:text-fg">← Back to site</Link>
      </div>
    </main>
  );
}
