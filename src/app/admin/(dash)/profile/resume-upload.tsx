"use client";

import { useFormAction } from "@/lib/use-form-action";
import { useState } from "react";
import { ExternalLink, FileText, Upload } from "lucide-react";
import { removeResume, uploadResume, type FormState } from "@/actions/admin";
import { DeleteButton, SubmitButton } from "@/components/admin/form-ui";

export function ResumeUpload({ resumeUrl, fileName, hasProfile }: { resumeUrl: string | null; fileName: string | null; hasProfile: boolean }) {
  const [state, action, pending] = useFormAction<FormState>(uploadResume, {});
  const [picked, setPicked] = useState<string | null>(null);

  return (
    <section className="card h-fit p-5 sm:p-6" aria-labelledby="resume-heading">
      <h2 id="resume-heading" className="font-semibold">Resume (PDF)</h2>
      <p className="mt-1 text-sm text-muted">
        Shown on <code>/resume</code> and used by every “Download resume” button. Without an upload, the site generates a printable resume from your timeline and skills.
      </p>

      {resumeUrl ? (
        <div className="mt-4 flex items-center gap-3 rounded-lg border border-border bg-surface-2 p-3">
          <FileText className="h-8 w-8 shrink-0 text-accent" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{fileName ?? "resume.pdf"}</p>
            <a href={resumeUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-accent hover:underline">
              Open <ExternalLink className="h-3 w-3" aria-hidden />
            </a>
          </div>
          <DeleteButton action={removeResume} label="Remove resume" />
        </div>
      ) : (
        <p className="mt-4 rounded-lg border border-dashed border-border p-3 text-sm text-muted">No resume uploaded — the generated resume is shown.</p>
      )}

      <form onSubmit={action} className="mt-4 space-y-3">
        <label htmlFor="resume" className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border p-6 text-center text-sm transition hover:border-accent">
          <Upload className="h-6 w-6 text-muted" aria-hidden />
          <span className="font-medium">{picked ?? (resumeUrl ? "Replace with a new PDF" : "Choose a PDF")}</span>
          <span className="text-xs text-muted">PDF · max 4 MB</span>
          <input id="resume" name="resume" type="file" accept="application/pdf" className="sr-only" onChange={(e) => setPicked(e.target.files?.[0]?.name ?? null)} />
        </label>
        {state.error && <p role="alert" className="text-sm text-red-500">{state.error}</p>}
        {state.ok && <p role="status" className="text-sm text-emerald-600 dark:text-emerald-400">{state.message}</p>}
        <div className="flex justify-end">
          {hasProfile ? <SubmitButton pending={pending}>Upload resume</SubmitButton> : <p className="text-sm text-muted">Save your profile first.</p>}
        </div>
      </form>
    </section>
  );
}
