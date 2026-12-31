"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";

const ContactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.email("Please enter a valid email").max(200),
  subject: z.string().trim().max(150).optional().or(z.literal("")),
  body: z.string().trim().min(10, "Message should be at least 10 characters").max(5000),
  website: z.string().max(0).optional(), // honeypot — must be empty
});

export type ContactState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Partial<Record<"name" | "email" | "subject" | "body", string>>;
  values?: Record<string, string>;
};

export async function sendMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = ContactSchema.safeParse(raw);
  if (!parsed.success) {
    // Silently "succeed" for bots that filled the honeypot.
    if (raw.website) return { ok: true };
    const fieldErrors: ContactState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof NonNullable<ContactState["fieldErrors"]>;
      fieldErrors[key] ??= issue.message;
    }
    return { error: "Please fix the highlighted fields.", fieldErrors, values: raw };
  }
  const { name, email, subject, body } = parsed.data;
  await prisma.message.create({ data: { name, email: email.toLowerCase(), subject: subject || null, body } });
  return { ok: true };
}
