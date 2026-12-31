"use client";

import { useFormAction } from "@/lib/use-form-action";
import type { Profile } from "@prisma/client";
import { saveProfile, type FormState } from "@/actions/admin";
import { Field, SubmitButton, Toggle } from "@/components/admin/form-ui";

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, action, pending] = useFormAction<FormState>(saveProfile, {});
  const e = state.fieldErrors ?? {};
  return (
    <form onSubmit={action} className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
      <Field label="Full name" name="name" error={e.name}><input id="name" name="name" defaultValue={profile.name} className="input" required /></Field>
      <Field label="Initials (logo)" name="initials" error={e.initials}><input id="initials" name="initials" defaultValue={profile.initials} maxLength={3} className="input" required /></Field>
      <Field label="Headline role" name="role" error={e.role}><input id="role" name="role" defaultValue={profile.role} className="input" required /></Field>
      <Field label="Email" name="email" error={e.email}><input id="email" name="email" type="email" defaultValue={profile.email} className="input" required /></Field>
      <Field label="Focus areas" name="roles" hint="One per line — shown as tags in the hero." className="sm:col-span-2" error={e.roles}>
        <textarea id="roles" name="roles" rows={4} defaultValue={profile.roles.join("\n")} className="input" />
      </Field>
      <Field label="Tagline" name="tagline" className="sm:col-span-2" error={e.tagline}>
        <textarea id="tagline" name="tagline" rows={2} defaultValue={profile.tagline} className="input" required />
      </Field>
      <Field label="About me" name="about" className="sm:col-span-2" error={e.about}>
        <textarea id="about" name="about" rows={5} defaultValue={profile.about} className="input" required />
      </Field>
      <Field label="Location" name="location" error={e.location}><input id="location" name="location" defaultValue={profile.location ?? ""} className="input" /></Field>
      <Field label="GitHub URL" name="githubUrl" error={e.githubUrl}><input id="githubUrl" name="githubUrl" type="url" defaultValue={profile.githubUrl ?? ""} className="input" /></Field>
      <Field label="LinkedIn URL" name="linkedinUrl" error={e.linkedinUrl}><input id="linkedinUrl" name="linkedinUrl" type="url" defaultValue={profile.linkedinUrl ?? ""} className="input" /></Field>
      <Field label="X / Twitter URL" name="twitterUrl" error={e.twitterUrl}><input id="twitterUrl" name="twitterUrl" type="url" defaultValue={profile.twitterUrl ?? ""} className="input" /></Field>
      <div className="sm:col-span-2"><Toggle name="openToWork" label="Show “Looking for internships” badge" defaultChecked={profile.openToWork} /></div>
      <fieldset className="grid gap-4 border-t border-border pt-4 sm:col-span-2 sm:grid-cols-2">
        <legend className="mb-2 pt-4 text-sm font-semibold">Academics</legend>
        <Field label="University" name="university" error={e.university}><input id="university" name="university" defaultValue={profile.university ?? ""} className="input" placeholder="Uttara University" /></Field>
        <Field label="Department" name="department" hint="Shown as “{Department} student”." error={e.department}><input id="department" name="department" defaultValue={profile.department ?? ""} className="input" placeholder="CSE" /></Field>
        <Field label="Degree" name="degree" error={e.degree}><input id="degree" name="degree" defaultValue={profile.degree ?? ""} className="input" placeholder="B.Sc. in Computer Science & Engineering" /></Field>
        <Field label="Current semester" name="currentSemester" error={e.currentSemester}><input id="currentSemester" name="currentSemester" defaultValue={profile.currentSemester ?? ""} className="input" placeholder="7th semester" /></Field>
        <Field label="Expected graduation" name="expectedGraduation" error={e.expectedGraduation}><input id="expectedGraduation" name="expectedGraduation" defaultValue={profile.expectedGraduation ?? ""} className="input" placeholder="Dec 2027" /></Field>
        <Field label="CGPA" name="cgpa" error={e.cgpa}>
          <input id="cgpa" name="cgpa" defaultValue={profile.cgpa ?? ""} className="input" placeholder="3.70 / 4.00" />
          <div className="mt-2"><Toggle name="showCgpa" label="Show CGPA on the site and resume" defaultChecked={profile.showCgpa} /></div>
        </Field>
        <Field label="Looking for" name="lookingFor" hint="Shown next to the badge, e.g. “Software engineering internship · Summer 2027”." className="sm:col-span-2" error={e.lookingFor}>
          <input id="lookingFor" name="lookingFor" defaultValue={profile.lookingFor ?? ""} className="input" />
        </Field>
        <Field label="Key courses" name="keyCourses" hint="One per line." error={e.keyCourses}>
          <textarea id="keyCourses" name="keyCourses" rows={5} defaultValue={profile.keyCourses.join("\n")} className="input" />
        </Field>
        <Field label="Research interests" name="researchInterests" hint="One per line — useful for teachers and supervisors." error={e.researchInterests}>
          <textarea id="researchInterests" name="researchInterests" rows={5} defaultValue={profile.researchInterests.join("\n")} className="input" />
        </Field>
      </fieldset>
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4 sm:col-span-2">
        {state.error && <p role="alert" className="mr-auto text-sm text-red-500">{state.error}</p>}
        {state.ok && <p role="status" className="mr-auto text-sm text-emerald-600 dark:text-emerald-400">{state.message}</p>}
        <SubmitButton pending={pending}>Save profile</SubmitButton>
      </div>
    </form>
  );
}
