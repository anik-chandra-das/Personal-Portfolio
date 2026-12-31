import { BookOpen, Microscope } from "lucide-react";
import type { SiteProfile } from "@/lib/data";

/** About text plus the academic details teachers look for: key courses and research interests. */
export function Academics({ profile }: { profile: SiteProfile }) {
  const hasCourses = profile.keyCourses.length > 0;
  const hasResearch = profile.researchInterests.length > 0;
  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
      <p className="whitespace-pre-line text-lg leading-relaxed text-muted">{profile.about}</p>
      {(hasCourses || hasResearch) && (
        <div className="grid gap-4">
          {hasCourses && (
            <div className="card p-6">
              <h3 className="flex items-center gap-2 font-semibold"><BookOpen className="h-4 w-4 text-accent" aria-hidden /> Key courses</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {profile.keyCourses.map((c) => <li key={c} className="chip">{c}</li>)}
              </ul>
            </div>
          )}
          {hasResearch && (
            <div className="card p-6">
              <h3 className="flex items-center gap-2 font-semibold"><Microscope className="h-4 w-4 text-accent" aria-hidden /> Research interests</h3>
              <ul className="mt-4 space-y-2 text-sm">
                {profile.researchInterests.map((r) => (
                  <li key={r} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />{r}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
