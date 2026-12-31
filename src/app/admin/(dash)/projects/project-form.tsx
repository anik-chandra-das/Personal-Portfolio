"use client";

import { useFormAction } from "@/lib/use-form-action";
import type { Project } from "@prisma/client";
import { PROJECT_CATEGORY_LABELS, type ProjectCategoryStr } from "@/lib/student";
import { saveProject, type FormState } from "@/actions/admin";
import { Field, FormActions, ImageField, Toggle } from "@/components/admin/form-ui";
import { MarkdownEditor } from "@/components/admin/markdown-editor";

export function ProjectForm({ project }: { project?: Project }) {
  const [state, action, pending] = useFormAction<FormState>(saveProject.bind(null, project?.id ?? null), {});
  const e = state.fieldErrors ?? {};

  return (
    <form onSubmit={action} className="card grid gap-5 p-5 sm:p-6">
      <fieldset className="grid gap-4 rounded-xl border border-accent/30 bg-accent-soft/50 p-4 sm:grid-cols-2">
        <legend className="sr-only">Visibility</legend>
        <Toggle name="published" label="Published" description="On: visible on the site. Off: saved as a draft only you can see." defaultChecked={project?.published ?? true} />
        <Toggle name="featured" label="Featured on home page" description="Shows this project in the home page Projects section." defaultChecked={project?.featured ?? false} />
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" name="title" error={e.title}><input id="title" name="title" defaultValue={project?.title} required className="input" /></Field>
        <Field label="Slug" name="slug" hint="Leave blank to generate from the title." error={e.slug}><input id="slug" name="slug" defaultValue={project?.slug} className="input" /></Field>
      </div>
      <Field label="Summary" name="summary" hint="One or two sentences shown on cards." error={e.summary}>
        <textarea id="summary" name="summary" rows={2} defaultValue={project?.summary} required className="input" />
      </Field>
      <ImageField name="image" label="Cover image" current={project?.imageUrl ?? null} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Live demo URL" name="liveUrl" error={e.liveUrl}><input id="liveUrl" name="liveUrl" type="url" defaultValue={project?.liveUrl ?? ""} className="input" placeholder="https://" /></Field>
        <Field label="GitHub repository URL" name="repoUrl" error={e.repoUrl}><input id="repoUrl" name="repoUrl" type="url" defaultValue={project?.repoUrl ?? ""} className="input" placeholder="https://github.com/…" /></Field>
      </div>
      <Field label="Project type" name="category" error={e.category}>
        <select id="category" name="category" defaultValue={project?.category ?? "PERSONAL"} className="input sm:max-w-xs">
          {(Object.keys(PROJECT_CATEGORY_LABELS) as ProjectCategoryStr[]).map((c) => <option key={c} value={c}>{PROJECT_CATEGORY_LABELS[c]}</option>)}
        </select>
      </Field>
      <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
        <Field label="Tags" name="tags" hint="Comma-separated, e.g. Next.js, PostgreSQL" error={e.tags}><input id="tags" name="tags" defaultValue={project?.tags.join(", ")} className="input" /></Field>
        <Field label="Sort order" name="order" error={e.order}><input id="order" name="order" type="number" defaultValue={project?.order ?? 0} className="input" /></Field>
      </div>
      <Field label="Description (Markdown)" name="description" error={e.description}><MarkdownEditor name="description" defaultValue={project?.description} rows={8} error={!!e.description} /></Field>
      <Field label="Architecture notes (Markdown)" name="architecture" error={e.architecture}><MarkdownEditor name="architecture" defaultValue={project?.architecture} rows={8} /></Field>
      <Field label="Challenges faced (Markdown)" name="challenges" error={e.challenges}><MarkdownEditor name="challenges" defaultValue={project?.challenges} rows={8} /></Field>
      {state.error && <p role="alert" className="text-sm text-red-500">{state.error}</p>}
      <FormActions pending={pending} cancelHref="/admin/projects" label={project ? "Save changes" : "Create project"} />
    </form>
  );
}
