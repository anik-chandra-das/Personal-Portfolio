import type { Skill } from "@prisma/client";
import { groupSkills } from "@/lib/student";

export function Skills({ skills }: { skills: Skill[] }) {
  if (!skills.length) return <p className="text-muted">Skills coming soon.</p>;
  const groups = groupSkills(skills);
  const hasLearning = groups.some((g) => g.learning.length);

  return (
    <div>
      {hasLearning && (
        <p className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
          <span className="inline-flex items-center gap-2"><span className="chip-accent">Aa</span> Comfortable with</span>
          <span className="inline-flex items-center gap-2"><span className="chip-dashed">Aa</span> Currently learning</span>
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((g) => (
          <div key={g.category} className="card p-6">
            <h3 className="font-semibold">{g.category}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {g.comfortable.map((n, i) => <li key={`c-${i}`} className="chip-accent">{n}</li>)}
              {g.learning.map((n, i) => <li key={`l-${i}`} className="chip-dashed"><span className="sr-only">Learning: </span>{n}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
