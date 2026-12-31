"use client";

import { useState, useTransition } from "react";
import { CheckCheck, ChevronDown, Mail, MailOpen, Reply } from "lucide-react";
import type { Message } from "@prisma/client";
import { deleteMessage, markAllRead, markMessageOpened, setMessageRead } from "@/actions/admin";
import { DeleteButton } from "@/components/admin/form-ui";
import { cn, formatDate } from "@/lib/utils";

export function MessageItem({ message }: { message: Message }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  // Optimistic local read state; the server value wins whenever the list re-renders.
  const [openedLocally, setOpenedLocally] = useState(false);
  const m = { ...message, read: message.read || openedLocally };

  const toggleOpen = () => {
    setOpen((o) => !o);
    // Opening an unread message marks it as read.
    if (!open && !m.read) {
      setOpenedLocally(true);
      markMessageOpened(m.id).catch(() => setOpenedLocally(false));
    }
  };

  return (
    <article className={cn("p-4", !m.read && "bg-accent-soft/40")}>
      <div className="flex items-start gap-3">
        <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", m.read ? "bg-transparent" : "bg-accent")} aria-label={m.read ? "Read" : "Unread"} />
        <button type="button" onClick={toggleOpen} aria-expanded={open} className="min-w-0 flex-1 text-left">
          <p className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className={cn("truncate", !m.read && "font-semibold")}>{m.name} <span className="font-normal text-muted">&lt;{m.email}&gt;</span></span>
            <time className="text-xs text-muted" dateTime={m.createdAt.toISOString()}>{formatDate(m.createdAt, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })}</time>
          </p>
          <p className={cn("truncate text-sm", m.read ? "text-muted" : "text-fg")}>{m.subject || "(no subject)"} — <span className="text-muted">{m.body.slice(0, 120)}</span></p>
        </button>
        <ChevronDown className={cn("mt-1 h-4 w-4 shrink-0 text-muted transition-transform", open && "rotate-180")} aria-hidden />
      </div>
      {open && (
        <div className="mt-3 pl-5">
          <p className="whitespace-pre-wrap rounded-lg border border-border bg-surface p-4 text-sm">{m.body}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || "Your message"}`)}`} className="btn-primary px-3 py-1.5"><Reply className="h-3.5 w-3.5" aria-hidden /> Reply</a>
            <button type="button" disabled={pending} onClick={() => start(async () => { setOpenedLocally(false); await setMessageRead(m.id, !m.read); })} className="btn-outline px-3 py-1.5">
              {m.read ? <><Mail className="h-3.5 w-3.5" aria-hidden /> Mark unread</> : <><MailOpen className="h-3.5 w-3.5" aria-hidden /> Mark read</>}
            </button>
            <DeleteButton action={deleteMessage.bind(null, m.id)} label="Delete message" />
          </div>
        </div>
      )}
    </article>
  );
}

export function MarkAllReadButton() {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} onClick={() => start(() => markAllRead())} className="btn-outline">
      <CheckCheck className="h-4 w-4" aria-hidden /> Mark all read
    </button>
  );
}
