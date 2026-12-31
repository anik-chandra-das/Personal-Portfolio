# Student Portfolio Redesign — Design

## Intent
The site currently reads as an experienced developer's portfolio (job-first timeline, "open to new
opportunities", fake jobs, 92% skill bars). The owner is a current CSE student at Uttara University.
Two audiences must be served:
- **Recruiters** (internships): skim hero, projects, skills, resume.
- **University teachers** (research/thesis supervision, recommendations): look for department,
  semester, CGPA, coursework, research interests, research/thesis work, awards.

## Goals
- New public UI with the best possible UX: clear hierarchy, fast to scan, accessible, mobile-first.
- Student-first content: academics, research interests, internship availability.
- Everything stays editable from the existing admin dashboard.

## Non-goals
- **Blog system stays exactly as it is** — blog pages, post components, admin post editor, post
  schema and actions are not modified. (Blog pages pick up the new colour palette/fonts only,
  because they share global tokens.)
- No admin redesign. The dashboard only gets the new fields/options it needs.
- No per-course grades, no separate Courses/Achievements admin pages (option 2, deferred).

## Anti-goals
- Losing existing data in the database.
- Inventing achievements on the public site (seed examples are clearly placeholders / drafts).

## Approaches considered
1. **Redesign in place + extend existing models** — chosen. One migration, existing admin pages.
2. Same + separate Courses/Achievements admin pages — richer, ~2× work. Deferred.
3. Recruiter/Teacher view toggle — visitors won't discover it; rejected.

## Data changes (one Prisma migration, additive and data-safe)
- `Profile` adds: `university`, `department`, `degree`, `currentSemester`, `cgpa` (string, e.g.
  "3.72 / 4.00"), `showCgpa` (bool, default false), `expectedGraduation` (string, e.g. "Dec 2027"),
  `keyCourses String[]`, `researchInterests String[]`, `lookingFor` (string, e.g. "Software
  engineering internship · Summer 2027"). All optional / defaulted.
  `openToWork` stays; its label becomes "Looking for internships" badge. `roles` stays and is
  relabelled "Focus areas" (shown as chips, typing effect removed).
- `TimelineKind` adds `ACTIVITY`, `AWARD`, `CERTIFICATION`.
- `Skill` adds `level` enum `SkillLevel { COMFORTABLE, LEARNING }` default `COMFORTABLE`;
  migration sets existing rows with proficiency < 60 to `LEARNING`. `proficiency` column kept
  (unused in UI) so no data is dropped.
- `Project` adds `category` enum `ProjectCategory { PERSONAL, COURSE, HACKATHON, RESEARCH }`
  default `PERSONAL`.

## Admin dashboard (additions only)
- Profile form: new "Academics" group with the fields above; badge label text updated.
- Timeline form: kind select gains Activity / Award / Certification.
- Skills: proficiency number replaced by a Comfortable / Learning select.
- Project form: category select.

## Public UI
**Visual direction:** calm "academic-modern". Warm paper background (light) / deep navy (dark),
one accent (teal), serif display font for headings (Instrument Serif or similar via next/font) +
Geist for body. No gradient blobs, no typing animation. Generous spacing, clear cards, visible
focus states, ≥4.5:1 contrast.

**Home page order:**
1. **Hero** — name; line "CSE student · {university} · {currentSemester}"; tagline; "Looking for
   internships" badge + `lookingFor` text; focus-area chips; buttons: View projects, Resume,
   GitHub, LinkedIn. Right side (desktop): an "At a glance" card — degree, expected graduation,
   CGPA (if `showCgpa`), location.
2. **About & Academics** — about text; key courses as chips; research interests list.
3. **Projects** — featured projects; cards show category badge (Course / Personal / Hackathon /
   Research).
4. **Skills** — grouped by category; "Comfortable with" and "Currently learning" tag groups.
5. **Journey** (timeline) — filter: All / Education / Experience / Activities / Awards &
   Certifications. Education shown first by default sort within dates; empty filters hidden.
6. **GitHub activity** — unchanged logic, restyled.
7. **Latest articles** — existing PostCard, unchanged.
8. **Contact** — two short prompts ("Recruiters: internship roles…", "Teachers: research or thesis
   supervision…") + existing contact form.

**Nav:** About, Projects, Journey, Blog, Contact + Resume button. Same mobile drawer behaviour.

**Projects page/detail:** restyled; category shown; category added as a filter option in the
explorer alongside existing tag search.

**Resume (generated version):** Education first (with CGPA if shown, key courses), Research
interests, Projects, Experience (if any), Activities / Awards / Certifications, Skills.
Uploaded-PDF mode unchanged.

**Footer:** restyled, same links.

## Seed / defaults
`config/site.ts` default profile and `prisma/seed.ts` timeline replaced with student-style
examples (B.Sc. CSE at Uttara University, a club activity, a certification). Seed only affects
fresh databases; the live database keeps its data.

## Verification
`npm run typecheck`, `npm run lint`, `npm run build`; run dev server and check home, projects,
blog, resume and admin forms at 375px and desktop, light and dark.

## Left to the builder
Exact colours/spacing values, icon choices, component breakdown, migration SQL details.
