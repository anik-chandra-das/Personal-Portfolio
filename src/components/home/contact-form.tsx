"use client";

import { useFormAction } from "@/lib/use-form-action";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { sendMessage, type ContactState } from "@/actions/contact";

export function ContactForm() {
  const [state, action, pending] = useFormAction<ContactState>(sendMessage, {});

  if (state.ok) {
    return (
      <div className="card flex flex-col items-center gap-3 p-10 text-center" role="status">
        <CheckCircle2 className="h-10 w-10 text-emerald-500" aria-hidden />
        <h3 className="text-lg font-semibold">Thanks for reaching out!</h3>
        <p className="text-muted">Your message has been received. I&apos;ll get back to you soon.</p>
      </div>
    );
  }

  const err = state.fieldErrors ?? {};
  const v = state.values ?? {};
  return (
    <form onSubmit={action} className="card grid gap-4 p-6 sm:grid-cols-2" noValidate>
      <div>
        <label htmlFor="name" className="label">Name</label>
        <input id="name" name="name" required autoComplete="name" defaultValue={v.name} className="input" aria-invalid={!!err.name} aria-describedby={err.name ? "name-err" : undefined} />
        {err.name && <p id="name-err" className="mt-1 text-xs text-red-500">{err.name}</p>}
      </div>
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" defaultValue={v.email} className="input" aria-invalid={!!err.email} aria-describedby={err.email ? "email-err" : undefined} />
        {err.email && <p id="email-err" className="mt-1 text-xs text-red-500">{err.email}</p>}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="subject" className="label">Subject <span className="font-normal text-muted">(optional)</span></label>
        <input id="subject" name="subject" defaultValue={v.subject} className="input" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="body" className="label">Message</label>
        <textarea id="body" name="body" required rows={5} defaultValue={v.body} className="input resize-y" aria-invalid={!!err.body} aria-describedby={err.body ? "body-err" : undefined} />
        {err.body && <p id="body-err" className="mt-1 text-xs text-red-500">{err.body}</p>}
      </div>
      {/* Honeypot: hidden from people, tempting for bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-red-500" role="alert">{state.error}</p>
        <button type="submit" disabled={pending} className="btn-primary px-5 py-2.5">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
          {pending ? "Sending…" : "Send message"}
        </button>
      </div>
    </form>
  );
}
