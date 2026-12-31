# Student Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the portfolio into a student-first site (internship recruiters + university teachers) with a new public UI, adding only the admin fields needed.

**Architecture:** One additive Prisma migration extends `Profile`, `TimelineKind`, `Skill`, `Project`. Pure display helpers live in `src/lib/student.ts` (unit-tested with `node:test` via `tsx`). Public components are restyled/rewritten in place; admin forms gain fields; blog files are not touched.

**Tech Stack:** Next.js 16.5 (App Router, Cache Components), React 19, Prisma 6 / PostgreSQL (Neon), Tailwind v4, Zod 4, lucide-react, next/font.

**Spec:** `docs/superpowers/specs/2026-12-21-student-portfolio-redesign-design.md`

## Global Constraints
- Read the relevant guide in `node_modules/next/dist/docs/` before writing Next-specific code (AGENTS.md).
- Do NOT modify: `src/app/(site)/blog/**`, `src/components/blog/**`, `src/app/admin/(dash)/posts/**`, `savePost`/`deletePost`, `Post` model.
- Admin: add fields/options only; no admin restyle.
- Migration must be additive; no column/data drops. `proficiency`, `roles`, `openToWork` columns stay.
- `.env` points at a Neon database (possibly the live one): **ask the user before running any `prisma migrate` command against it.**
- Not a git repo: "commit" steps are skipped unless the user runs `git init`.
- Colours: light bg `#f7f5f0`, surface `#ffffff`, fg `#1c1917`, muted `#57534e`, border `#e7e2d9`, accent `#0f766e`; dark bg `#0b1220`, surface `#111a2e`, fg `#e8edf5`, muted `#9aa7bb`, border `#1f2a44`, accent `#2dd4bf` (accent-fg `#04201d`). Headings: `Instrument_Serif` (next/font/google, weight 400); body stays Geist.
- Every text pair ≥ 4.5:1 contrast; visible focus rings; works at 375px with no horizontal scroll.

## Review Focus
1. Existing profile row has the new fields null/empty → hero/academics/resume must not render empty separators ("· ·"), empty cards, or "CGPA:" with nothing. (Test: `academicLine` cases in Task 1.)
2. `showCgpa = false` → CGPA hidden on home AND generated resume. (Test: `atAGlance` in Task 1.)
3. Timeline with no entries of a kind → that filter button is not shown; "All" always shown. (Test: `availableTimelineFilters` in Task 1.)
4. Legacy skills keep a sensible level after migration (proficiency < 60 → LEARNING). (Verified by SQL in Task 2 step 4.)
5. `getProjects()` select must include `category`, else cards show no badge/type errors. (Typecheck in Task 4.)

---

### Task 1: Student display helpers (pure, tested)

**Files:**
- Create: `src/lib/student.ts`, `src/lib/student.test.ts`
- Modify: `package.json` (script `"test": "tsx --test src/**/*.test.ts"`)

**Interfaces — Produces** (types are local string unions so the file has no Prisma import and runs under plain tsx):
- `type TimelineKindStr = "WORK" | "EDUCATION" | "ACTIVITY" | "AWARD" | "CERTIFICATION"`
- `type TimelineFilter = "ALL" | "EDUCATION" | "WORK" | "ACTIVITY" | "RECOGNITION"`
- `TIMELINE_FILTER_LABELS: Record<TimelineFilter, string>` = All / Education / Experience / Activities / Awards & Certifications
- `matchesTimelineFilter(kind: TimelineKindStr, f: TimelineFilter): boolean` (RECOGNITION = AWARD|CERTIFICATION)
- `availableTimelineFilters(kinds: TimelineKindStr[]): TimelineFilter[]` — `"ALL"` first, then only non-empty, in label order
- `TIMELINE_KIND_LABELS: Record<TimelineKindStr, string>` = Experience / Education / Activity / Award / Certification
- `PROJECT_CATEGORY_LABELS: Record<"PERSONAL"|"COURSE"|"HACKATHON"|"RESEARCH", string>` = Personal / Course project / Hackathon / Research
- `groupSkills(skills: {name:string; category:string; level:"COMFORTABLE"|"LEARNING"}[]): {category:string; comfortable:string[]; learning:string[]}[]` — preserves input order
- `academicLine(p: {department?:string|null; university?:string|null; currentSemester?:string|null; role:string}): string` — `"{department} student · {university} · {currentSemester}"` skipping empty parts; if department empty, first part is `role`
- `atAGlance(p: {degree?, expectedGraduation?, cgpa?, showCgpa:boolean, location?}): {label:string; value:string}[]` — rows Degree / Expected graduation / CGPA / Based in, empty values skipped, CGPA only when `showCgpa && cgpa`

- [ ] **Step 1: Write failing tests** in `src/lib/student.test.ts` using `node:test` + `node:assert/strict`:
  - `academicLine({department:"CSE",university:"Uttara University",currentSemester:"7th semester",role:"x"})` → `"CSE student · Uttara University · 7th semester"`
  - `academicLine({department:"",university:null,currentSemester:null,role:"Full-Stack Developer"})` → `"Full-Stack Developer"`
  - `atAGlance({degree:"B.Sc. in CSE",cgpa:"3.70 / 4.00",showCgpa:false,location:"Dhaka"})` has no row labelled `"CGPA"`; with `showCgpa:true` it includes `{label:"CGPA",value:"3.70 / 4.00"}`
  - `availableTimelineFilters(["EDUCATION","AWARD"])` → `["ALL","EDUCATION","RECOGNITION"]`; `availableTimelineFilters([])` → `["ALL"]`
  - `matchesTimelineFilter("CERTIFICATION","RECOGNITION")` → true; `("WORK","EDUCATION")` → false
  - `groupSkills` of `[{React,Frontend,COMFORTABLE},{Rust,Backend,LEARNING},{Next.js,Frontend,LEARNING}]` → `[{category:"Frontend",comfortable:["React"],learning:["Next.js"]},{category:"Backend",comfortable:[],learning:["Rust"]}]`
- [ ] **Step 2:** `npm test` → FAIL (module not found).
- [ ] **Step 3:** Implement `src/lib/student.ts` per the interfaces.
- [ ] **Step 4:** `npm test` → all pass.

### Task 2: Schema + migration

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/20261221000000_student/migration.sql`

**Interfaces — Produces:**
- `Profile`: `university String?`, `department String?`, `degree String?`, `currentSemester String?`, `cgpa String?`, `showCgpa Boolean @default(false)`, `expectedGraduation String?`, `keyCourses String[] @default([])`, `researchInterests String[] @default([])`, `lookingFor String?`
- `enum TimelineKind { WORK EDUCATION ACTIVITY AWARD CERTIFICATION }`
- `enum SkillLevel { COMFORTABLE LEARNING }`; `Skill.level SkillLevel @default(COMFORTABLE)`; `Skill.proficiency Int @default(0)`
- `enum ProjectCategory { PERSONAL COURSE HACKATHON RESEARCH }`; `Project.category ProjectCategory @default(PERSONAL)`

- [ ] **Step 1:** Edit schema as above.
- [ ] **Step 2:** Hand-write migration SQL: `ALTER TYPE "TimelineKind" ADD VALUE ...` ×3; `CREATE TYPE` for the two new enums; `ALTER TABLE ... ADD COLUMN` for each new column with defaults; `ALTER TABLE "Skill" ALTER COLUMN "proficiency" SET DEFAULT 0`; then `UPDATE "Skill" SET "level" = 'LEARNING' WHERE "proficiency" < 60;`
- [ ] **Step 3:** `npx prisma validate && npx prisma generate` → success (no DB access needed).
- [ ] **Step 4 (needs user OK):** ask the user, then `npx prisma migrate deploy`; verify with `npx prisma db execute --stdin <<< 'SELECT level, count(*) FROM "Skill" GROUP BY 1;'` shows rows.

### Task 3: Profile type, defaults, seed, admin actions & forms

**Files:**
- Modify: `src/config/site.ts`, `prisma/seed.ts`, `prisma/content.ts` (projects get `category`), `src/actions/admin.ts`, `src/app/admin/(dash)/profile/profile-form.tsx`, `src/app/admin/(dash)/timeline/timeline-form.tsx`, `src/app/admin/(dash)/skills/skill-row.tsx`, `src/app/admin/(dash)/skills/page.tsx` (description text), `src/app/admin/(dash)/projects/project-form.tsx`

**Interfaces — Consumes:** Task 2 Prisma types. **Produces:** `SiteProfile` gains the 10 Profile fields (same names/types, arrays as `string[]`).

- [ ] **Step 1:** `SiteProfile` + `defaultProfile`: student values — `role: "CSE Student"`, `roles: ["Web development","Databases","Machine learning"]` (focus areas), `university: "Uttara University"`, `department: "CSE"`, `degree: "B.Sc. in Computer Science & Engineering"`, `currentSemester: null`, `cgpa: null`, `showCgpa: false`, `expectedGraduation: null`, `keyCourses: ["Data Structures","Algorithms","Database Systems","Operating Systems","Computer Networks","Software Engineering"]`, `researchInterests: []`, `lookingFor: "Software engineering internship"`, tagline/about rewritten in student voice. `navLinks`: About `/#about`, Projects `/projects`, Journey `/#journey`, Blog `/blog`, Contact `/#contact`.
- [ ] **Step 2:** `ProfileSchema` adds the fields (`lines` transform for the two arrays; optional strings → null; `showCgpa: bool`). `TimelineSchema.kind` enum adds 3 values. `SkillSchema`: replace `proficiency` with `level: z.enum(["COMFORTABLE","LEARNING"])`. `ProjectSchema` adds `category: z.enum([...4]).default("PERSONAL")`.
- [ ] **Step 3:** Profile form: new "Academics" fieldset (University, Department, Degree, Current semester, CGPA + Toggle "Show CGPA on site", Expected graduation, Key courses textarea one-per-line, Research interests textarea one-per-line, Looking for). Relabel "Typing-effect phrases" → "Focus areas" (hint "One per line — shown as tags in the hero"); toggle label → "Show “Looking for internships” badge".
- [ ] **Step 4:** Timeline form: 5 radios using `TIMELINE_KIND_LABELS`; field labels "Role / Degree / Title" and "Organization / Institution / Issuer"; checkbox text "This is ongoing". Skill row: range slider → `<select name="level">` Comfortable / Learning. Skills page description → "Grouped by category; shown as ‘Comfortable with’ and ‘Currently learning’." Project form: `<select name="category">` using `PROJECT_CATEGORY_LABELS`.
- [ ] **Step 5:** Seed: timeline → EDUCATION "B.Sc. in CSE" @ Uttara University (current), EDUCATION HSC, ACTIVITY "Member, Programming Club", CERTIFICATION example; skills use `level`; profile upsert writes new fields. Mark examples clearly in comments as placeholders.
- [ ] **Step 6:** `npm run typecheck` → passes for these files (public components may still error until Task 4/5; fix them there).

### Task 4: Design tokens, fonts, shared shell

**Files:**
- Modify: `src/app/globals.css`, `src/app/layout.tsx`, `src/components/ui/section.tsx`, `src/components/layout/navbar.tsx`, `src/components/layout/footer.tsx`, `src/lib/data.ts`

- [ ] **Step 1:** Read `node_modules/next/dist/docs/` font guide; add `Instrument_Serif` as `--font-display`; `@theme` gets `--font-display`; `section-title` and `h1` use `font-display`. Replace colour tokens per Global Constraints; update `viewport.themeColor`. Keep all existing utility names (blog/admin depend on them).
- [ ] **Step 2:** `getProjects()` select adds `category: true`; `getSkills()` orderBy drops `proficiency` (`[{category},{order},{name}]`).
- [ ] **Step 3:** Section: eyebrow with small accent rule, serif title, optional `action` slot (right-aligned link on desktop). Navbar: initials badge + name + small "CSE · Uttara University" subline (from new props `subtitle?: string`), new links, Resume button; keep drawer a11y code untouched. Footer: name + academic line + socials + Admin link.
- [ ] **Step 4:** `npm run typecheck` passes for these files.

### Task 5: Home page sections

**Files:**
- Modify: `src/app/(site)/page.tsx`, `src/components/home/hero.tsx`, `src/components/home/skills.tsx`, `src/components/home/timeline.tsx`, `src/components/projects/project-card.tsx`, `src/components/home/github-activity.tsx` (styling only), `src/components/home/contact-form.tsx` (styling only)
- Create: `src/components/home/academics.tsx`
- Delete: `src/components/home/typing-text.tsx` (only if no other import)

**Interfaces — Consumes:** Task 1 helpers, `SiteProfile` from Task 3.

- [ ] **Step 1: Hero** — two columns on `lg`: left = optional badge (pulsing dot + "Looking for internships", shown when `openToWork`) followed by `lookingFor` text; serif `h1` name; `academicLine(profile)`; tagline; focus-area chips (`roles`); buttons: View projects (primary), Resume (outline), GitHub/LinkedIn icon buttons. Right = "At a glance" card from `atAGlance(profile)` (hidden when empty). No min-h-screen; ~`py-20 sm:py-28`.
- [ ] **Step 2: Academics** (`academics.tsx`, `Academics({profile})`) — renders inside the `#about` section beside the about text: "Key courses" chips, "Research interests" list; each block hidden when its array is empty.
- [ ] **Step 3: Skills** — use `groupSkills`; each category card lists "Comfortable with" chips (solid) and "Currently learning" chips (dashed border); no bars/percentages.
- [ ] **Step 4: Timeline → Journey** — filters from `availableTimelineFilters`, labels from `TIMELINE_FILTER_LABELS`; icon per kind (GraduationCap, Briefcase, Users, Trophy, BadgeCheck); keep expand/collapse a11y; hide details chevron when `details` empty.
- [ ] **Step 5: Project card** — category badge (`PROJECT_CATEGORY_LABELS`) top-left, Featured star top-right; `ProjectSummary` gains `category`; replace fuchsia gradient placeholder with accent-soft tint + initials in serif.
- [ ] **Step 6: Page order & copy** — Hero → `#about` "About & academics" → `#projects` "Projects" → `#skills` "Skills" → `#journey` "Journey" (description "Education, experience, activities and awards.") → `#github` → `#blog` (unchanged PostCard) → `#contact` "Get in touch" with two cards: "Recruiters — internship and junior roles" and "Teachers — research, thesis or course projects", then email + ContactForm. Reply line: "I usually reply within a couple of days."
- [ ] **Step 7:** `npm run typecheck && npm run lint` → clean.

### Task 6: Projects pages + generated resume

**Files:**
- Modify: `src/components/projects/project-explorer.tsx`, `src/app/(site)/projects/page.tsx`, `src/app/(site)/projects/[slug]/page.tsx`, `src/app/resume/page.tsx`

- [ ] **Step 1:** Explorer: add a category segmented control ("All types" + categories present) above tag chips, URL param `type`; filter = query AND tags AND type. Detail page: show category badge next to title; restyle header.
- [ ] **Step 2:** Resume (generated branch only): header line uses `academicLine`; sections in order Education (with degree/CGPA via `atAGlance` rules, Key courses line) → Research interests (if any) → Projects → Experience (if any WORK) → Activities, Awards & Certifications (if any) → Skills (`groupSkills`: "Comfortable: …", "Learning: …"). Uploaded-PDF branch unchanged.
- [ ] **Step 3:** `npm run typecheck && npm run lint && npm test` → clean.

### Task 7: Full verification

- [ ] **Step 1:** `npm run build` → succeeds.
- [ ] **Step 2:** `npm run dev`; in browser check `/`, `/projects`, a project page, `/blog`, a post, `/resume`, `/admin/profile`, `/admin/timeline/new`, `/admin/skills`, a project form — at 375px and 1280px, light and dark. Confirm: no horizontal scroll, no empty separators, CGPA toggle works both ways, blog looks/behaves as before apart from palette.
- [ ] **Step 3:** Report results to the user, including anything not verified (e.g. migration not applied if they declined).
