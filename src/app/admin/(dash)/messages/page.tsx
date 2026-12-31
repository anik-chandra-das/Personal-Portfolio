import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/form-ui";
import { AdminLoading } from "@/components/admin/admin-loading";
import { MessageFilterTabs } from "./filter-tabs";
import { MessageItem, MarkAllReadButton } from "./message-item";

export const metadata = { title: "Messages" };

// Header + filter tabs render instantly; the list (which depends on ?filter=)
// streams in its own Suspense boundary, so switching tabs never blocks.
export default function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  return (
    <>
      <PageHeader title="Messages" description="Messages sent through the contact form." />
      <MessageFilterTabs />
      <Suspense fallback={<AdminLoading />}>
        <MessageList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function MessageList({ searchParams }: { searchParams: PageProps<"/admin/messages">["searchParams"] }) {
  const { filter } = await searchParams;
  const unreadOnly = filter === "unread";
  const [messages, unread, total] = await Promise.all([
    prisma.message.findMany({ where: unreadOnly ? { read: false } : undefined, orderBy: { createdAt: "desc" } }),
    prisma.message.count({ where: { read: false } }),
    prisma.message.count(),
  ]);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">{unread} unread of {total}</p>
        {unread > 0 && <MarkAllReadButton />}
      </div>
      {messages.length === 0 ? (
        <div className="card p-10 text-center text-muted">{unreadOnly ? "You're all caught up." : "No messages yet."}</div>
      ) : (
        <ul className="card divide-y divide-border">
          {messages.map((m) => <li key={m.id}><MessageItem message={m} /></li>)}
        </ul>
      )}
    </>
  );
}
