// Pure display helpers for the student-focused portfolio. No Prisma/Next imports so they
// can be unit-tested with `npm test` and shared by server and client components.

export type TimelineKindStr = "WORK" | "EDUCATION" | "ACTIVITY" | "AWARD" | "CERTIFICATION";
export type TimelineFilter = "ALL" | "EDUCATION" | "WORK" | "ACTIVITY" | "RECOGNITION";
export type ProjectCategoryStr = "PERSONAL" | "COURSE" | "HACKATHON" | "RESEARCH";
export type SkillLevelStr = "COMFORTABLE" | "LEARNING";

export const TIMELINE_FILTER_LABELS: Record<TimelineFilter, string> = {
  ALL: "All",
  EDUCATION: "Education",
  WORK: "Experience",
  ACTIVITY: "Activities",
  RECOGNITION: "Awards & Certifications",
};

export const TIMELINE_KIND_LABELS: Record<TimelineKindStr, string> = {
  WORK: "Experience",
  EDUCATION: "Education",
  ACTIVITY: "Activity",
  AWARD: "Award",
  CERTIFICATION: "Certification",
};

export const PROJECT_CATEGORY_LABELS: Record<ProjectCategoryStr, string> = {
  PERSONAL: "Personal",
  COURSE: "Course project",
  HACKATHON: "Hackathon",
  RESEARCH: "Research",
};

export const SKILL_LEVEL_LABELS: Record<SkillLevelStr, string> = {
  COMFORTABLE: "Comfortable",
  LEARNING: "Learning",
};

const FILTER_ORDER: TimelineFilter[] = ["EDUCATION", "WORK", "ACTIVITY", "RECOGNITION"];

export function matchesTimelineFilter(kind: TimelineKindStr, f: TimelineFilter): boolean {
  if (f === "ALL") return true;
  if (f === "RECOGNITION") return kind === "AWARD" || kind === "CERTIFICATION";
  return kind === f;
}

export function availableTimelineFilters(kinds: TimelineKindStr[]): TimelineFilter[] {
  return ["ALL", ...FILTER_ORDER.filter((f) => kinds.some((k) => matchesTimelineFilter(k, f)))];
}

export function groupSkills(skills: { name: string; category: string; level: SkillLevelStr }[]) {
  const groups = new Map<string, { category: string; comfortable: string[]; learning: string[] }>();
  for (const s of skills) {
    let g = groups.get(s.category);
    if (!g) groups.set(s.category, (g = { category: s.category, comfortable: [], learning: [] }));
    (s.level === "LEARNING" ? g.learning : g.comfortable).push(s.name);
  }
  return [...groups.values()];
}

const clean = (v?: string | null) => (v ?? "").trim();

export function academicLine(p: { department?: string | null; university?: string | null; currentSemester?: string | null; role: string }): string {
  const dept = clean(p.department);
  const deptLabel = /\bstudents?$/i.test(dept) ? dept : `${dept} student`;
  return [dept ? deptLabel : clean(p.role), clean(p.university), clean(p.currentSemester)].filter(Boolean).join(" · ");
}

export function atAGlance(p: {
  degree?: string | null;
  expectedGraduation?: string | null;
  cgpa?: string | null;
  showCgpa: boolean;
  location?: string | null;
}): { label: string; value: string }[] {
  const rows = [
    { label: "Degree", value: clean(p.degree) },
    { label: "Expected graduation", value: clean(p.expectedGraduation) },
    { label: "CGPA", value: p.showCgpa ? clean(p.cgpa) : "" },
    { label: "Based in", value: clean(p.location) },
  ];
  return rows.filter((r) => r.value);
}
