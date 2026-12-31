"use client";

import { useFormAction } from "@/lib/use-form-action";
import { useState } from "react";
import { Clock } from "lucide-react";
import type { Post } from "@prisma/client";
import { savePost, type FormState } from "@/actions/admin";
import { Field, FormActions, ImageField, Toggle } from "@/components/admin/form-ui";
import { MarkdownEditor } from "@/components/admin/markdown-editor";
import { readingTime } from "@/lib/utils";

export function PostForm({ post }: { post?: Post }) {
  const [state, action, pending] = useFormAction<FormState>(savePost.bind(null, post?.id ?? null), {});
  const [content, setContent] = useState(post?.content ?? "");
  const e = state.fieldErrors ?? {};

  return (
    <form onSubmit={action} className="card grid gap-5 p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" name="title" error={e.title}><input id="title" name="title" defaultValue={post?.title} required className="input" /></Field>
        <Field label="Slug" name="slug" hint="Leave blank to generate from the title." error={e.slug}><input id="slug" name="slug" defaultValue={post?.slug} className="input" /></Field>
      </div>
      <Field label="Excerpt" name="excerpt" error={e.excerpt}><textarea id="excerpt" name="excerpt" rows={2} defaultValue={post?.excerpt} required className="input" /></Field>
      <Field label="Category tags" name="tags" hint="Comma-separated, e.g. React, Performance" error={e.tags}><input id="tags" name="tags" defaultValue={post?.tags.join(", ")} className="input" /></Field>
      <ImageField name="cover" label="Cover image (optional)" current={post?.coverUrl ?? null} />
      <Field label="Content (Markdown)" name="content" error={e.content}>
        <MarkdownEditor name="content" defaultValue={post?.content} rows={20} onChange={setContent} error={!!e.content} />
        <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted">
          <Clock className="h-3.5 w-3.5" aria-hidden /> Estimated reading time: {readingTime(content)} min · {content.split(/\s+/).filter(Boolean).length} words
        </p>
      </Field>
      <Toggle name="published" label="Published (visible on the blog)" defaultChecked={post?.published ?? false} />
      {state.error && <p role="alert" className="text-sm text-red-500">{state.error}</p>}
      <FormActions pending={pending} cancelHref="/admin/posts" label={post ? "Save changes" : "Create post"} />
    </form>
  );
}
