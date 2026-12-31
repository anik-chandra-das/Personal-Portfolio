"use client";

import { useFormAction } from "@/lib/use-form-action";
import { useState } from "react";
import type { Skill } from "@prisma/client";
import { deleteSkill, saveSkill, type FormState } from "@/actions/admin";
import { DeleteButton, SubmitButton } from "@/components/admin/form-ui";

export function SkillRow({ skill }: { skill?: Skill }) {
  // The "add" row remounts after each successful create so it starts blank.
  const [generation, setGeneration] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);
  return (
    <>
      <SkillRowForm key={generation} skill={skill} onCreated={() => { setGeneration((g) => g + 1); setFlash("Skill added"); }} />
      {flash && <p role="status" className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">{flash}</p>}
    </>
  );
}

function SkillRowForm({ skill, onCreated }: { skill?: Skill; onCreated: () => void }) {
  const [state, action, pending] = useFormAction<FormState>(saveSkill.bind(null, skill?.id ?? null), {});
  const e = state.fieldErrors ?? {};
  const uid = skill?.id ?? "new";

  const [handled, setHandled] = useState(state);
  if (handled !== state) {
    setHandled(state);
    if (state.ok && !skill) queueMicrotask(onCreated);
  }

  return (
    <form onSubmit={action} className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1.2fr_1.6fr_5rem_auto]">
      <div>
        <label htmlFor={`name-${uid}`} className="label text-xs">Name</label>
        <input id={`name-${uid}`} name="name" defaultValue={skill?.name} required className="input" aria-invalid={!!e.name} />
      </div>
      <div>
        <label htmlFor={`cat-${uid}`} className="label text-xs">Category</label>
        <input id={`cat-${uid}`} name="category" list="skill-categories" defaultValue={skill?.category} required className="input" aria-invalid={!!e.category} />
      </div>
      <div>
        <label htmlFor={`lvl-${uid}`} className="label text-xs">Level</label>
        <select id={`lvl-${uid}`} name="level" defaultValue={skill?.level ?? "COMFORTABLE"} className="input">
          <option value="COMFORTABLE">Comfortable with</option>
          <option value="LEARNING">Currently learning</option>
        </select>
      </div>
      <div>
        <label htmlFor={`ord-${uid}`} className="label text-xs">Order</label>
        <input id={`ord-${uid}`} name="order" type="number" defaultValue={skill?.order ?? 0} className="input" />
      </div>
      <div className="flex items-center gap-2">
        <SubmitButton pending={pending}>{skill ? "Save" : "Add"}</SubmitButton>
        {skill && <DeleteButton action={deleteSkill.bind(null, skill.id)} label={`Delete ${skill.name}`} />}
      </div>
      {(state.error || state.ok) && (
        <p className={`text-xs sm:col-span-2 lg:col-span-5 ${state.error ? "text-red-500" : "text-emerald-600 dark:text-emerald-400"}`} role={state.error ? "alert" : "status"}>
          {state.error ? Object.values(e).join(" · ") || state.error : state.message}
        </p>
      )}
    </form>
  );
}
