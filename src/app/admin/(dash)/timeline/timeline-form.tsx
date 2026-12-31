"use client";

import { useFormAction } from "@/lib/use-form-action";
import { useState } from "react";
import type { TimelineEntry } from "@prisma/client";
import { saveTimeline, type FormState } from "@/actions/admin";
import { Field, FormActions } from "@/components/admin/form-ui";
import { TIMELINE_KIND_LABELS, type TimelineKindStr } from "@/lib/student";

const toInput = (d?: Date | null) => (d ? new Date(d).toISOString().slice(0, 10) : "");

export function TimelineForm({ entry }: { entry?: TimelineEntry }) {
  const [state, action, pending] = useFormAction<FormState>(saveTimeline.bind(null, entry?.id ?? null), {});
  const [current, setCurrent] = useState(entry ? !entry.endDate : false);
  const e = state.fieldErrors ?? {};

  return (
    <form onSubmit={action} className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
      <fieldset className="sm:col-span-2">
        <legend className="label">Type</legend>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {(Object.keys(TIMELINE_KIND_LABELS) as TimelineKindStr[]).map((k) => (
            <label key={k} className="inline-flex items-center gap-2"><input type="radio" name="kind" value={k} defaultChecked={(entry?.kind ?? "EDUCATION") === k} className="accent-[var(--accent)]" /> {TIMELINE_KIND_LABELS[k]}</label>
          ))}
        </div>
      </fieldset>
      <Field label="Role / Degree / Title" name="title" error={e.title}><input id="title" name="title" defaultValue={entry?.title} required className="input" /></Field>
      <Field label="Organization / Institution / Issuer" name="organization" error={e.organization}><input id="organization" name="organization" defaultValue={entry?.organization} required className="input" /></Field>
      <Field label="Location" name="location" error={e.location}><input id="location" name="location" defaultValue={entry?.location ?? ""} className="input" /></Field>
      <Field label="Sort order (ties on same start date)" name="order" error={e.order}><input id="order" name="order" type="number" defaultValue={entry?.order ?? 0} className="input" /></Field>
      <Field label="Start date" name="startDate" error={e.startDate}><input id="startDate" name="startDate" type="date" defaultValue={toInput(entry?.startDate)} required className="input" /></Field>
      <Field label="End date" name="endDate" error={e.endDate}>
        <input id="endDate" name="endDate" type="date" defaultValue={toInput(entry?.endDate)} disabled={current} className="input disabled:opacity-50" />
        {/* Disabled inputs aren't submitted, so send an explicit empty value for "present". */}
        {current && <input type="hidden" name="endDate" value="" />}
        <label className="mt-2 inline-flex items-center gap-2 text-xs"><input type="checkbox" checked={current} onChange={(ev) => setCurrent(ev.target.checked)} /> This is ongoing</label>
      </Field>
      <Field label="Summary" name="summary" className="sm:col-span-2" error={e.summary}><textarea id="summary" name="summary" rows={2} defaultValue={entry?.summary} required className="input" /></Field>
      <Field label="Details" name="details" hint="One bullet per line — shown when the entry is expanded." className="sm:col-span-2" error={e.details}>
        <textarea id="details" name="details" rows={5} defaultValue={entry?.details.join("\n")} className="input" />
      </Field>
      {state.error && <p role="alert" className="text-sm text-red-500 sm:col-span-2">{state.error}</p>}
      <div className="sm:col-span-2"><FormActions pending={pending} cancelHref="/admin/timeline" label={entry ? "Save changes" : "Add entry"} /></div>
    </form>
  );
}
