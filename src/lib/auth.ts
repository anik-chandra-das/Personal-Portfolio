import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, signSession, verifySession, type SessionPayload } from "./jwt";

export async function createSession(payload: SessionPayload) {
  const token = await signSession(payload);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function deleteSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Reads and verifies the session cookie once per request. */
export const getSession = cache(async () => {
  // Session checks are per-request (JWT expiry reads the clock), never prerendered.
  await connection();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return verifySession(token);
});

/**
 * Authoritative auth check. proxy.ts only does an optimistic redirect;
 * every admin page and server action must call this.
 */
export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}
