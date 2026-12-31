import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { AdminLoading } from "@/components/admin/admin-loading";
import { PageHeader } from "@/components/admin/form-ui";
import { SkillRow } from "./skill-row";

export const metadata = { title: "Skills" };

// The header renders instantly; data streams inside Suspense so navigations and
// server-action refreshes (updateTag/refresh) never block on the database.
export default function AdminSkillsPage() {
  return (
    <Suspense fallback={<><PageHeader title={"Skills"} /><AdminLoading /></>}>
      <SkillsContent />
    </Suspense>
  );
}

async function SkillsContent() {
  const skills = await prisma.skill.findMany({ orderBy: [{ category: "asc" }, { order: "asc" }, { name: "asc" }] });
  const categories = [...new Set(skills.map((s) => s.category))];
  return (
    <>
      <PageHeader title="Skills" description="Grouped by category on the site, as “Comfortable with” and “Currently learning”." />
      <datalist id="skill-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
      <section className="card mb-6 p-4" aria-labelledby="add-skill">
        <h2 id="add-skill" className="mb-3 text-sm font-semibold">Add a skill</h2>
        <SkillRow />
      </section>
      <section className="card divide-y divide-border" aria-label="Existing skills">
        {skills.length ? skills.map((s) => <div key={s.id} className="p-4"><SkillRow skill={s} /></div>) : <p className="p-6 text-center text-muted">No skills yet.</p>}
      </section>
    </>
  );
}
