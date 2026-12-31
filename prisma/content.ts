// Starter projects and blog posts used by the seed (and editable afterwards from the admin dashboard).
// Only the portfolio project is published; the other projects are drafts — publish them once
// they describe work you have actually built, and add your real links and results.

export const projects = [
  {
    slug: "personal-portfolio-cms",
    title: "Personal Portfolio & Content Dashboard",
    summary:
      "A full-stack portfolio where every section — profile, projects, blog, skills, timeline and resume — is stored in PostgreSQL and edited from a secure admin dashboard.",
    tags: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Tailwind CSS", "Vercel"],
    category: "PERSONAL" as const,
    featured: true,
    published: true,
    description: `Most student portfolios are static pages that need a code change and a redeploy for every update. I wanted a site I could keep current in seconds, so I built a small content management system around it.

**What it does**

- Public site with hero, about, skills, experience timeline, projects and a Markdown blog
- Admin dashboard to create, edit and publish every piece of content — no code changes needed
- Resume PDF upload with an in-browser viewer and a printable fallback page
- Contact form whose messages land in the dashboard inbox
- Privacy-friendly page-view analytics (counts per page per day, no cookies or personal data)
- Live GitHub repositories and contribution graph
- Light/dark theme, keyboard-accessible navigation and responsive layout`,
    architecture: `- **Next.js 16 App Router** with React Server Components; data is read on the server, so no API layer is exposed for public content
- **PostgreSQL on Neon** with **Prisma** for the schema, migrations and type-safe queries
- **Cache Components** (\`"use cache"\` + \`cacheTag\`): public pages are served from cache and each admin save calls \`updateTag\` so visitors see changes instantly
- **Server Actions** validated with **Zod** for every form
- **Auth:** bcrypt-hashed password, HS256 JWT in an \`httpOnly\`, \`sameSite=lax\` cookie; \`proxy.ts\` redirects early and every admin page and action re-verifies the session
- **Uploads:** Vercel Blob in production, \`public/uploads\` in local development
- Security headers (\`nosniff\`, frame and referrer policies) applied site-wide`,
    challenges: `**Stale content after edits.** Caching every public read made the site fast, but content edited outside the dashboard kept showing old values for hours. The fix was to tag every cached query (\`profile\`, \`projects\`, \`posts\`, …) and invalidate the matching tag in each server action, so saving in the dashboard is the single path that updates the site.

**Migrations on a serverless database.** Prisma migrations are unreliable through Neon's connection pooler. The app now uses the pooled URL for queries and a separate direct URL only for migrations.

**Keeping the admin area secure.** The edge \`proxy\` alone is only an optimistic check, so authorization is enforced again inside every page and server action — a request that skips the proxy still cannot change data.`,
    liveUrl: null,
    repoUrl: "https://github.com/mohammadhasibul/Personal-Portfolio",
  },
  {
    slug: "bloodlink-donor-finder",
    title: "BloodLink — Blood Donor Finder",
    summary:
      "Helps patients' families find nearby, eligible blood donors by blood group and area, instead of relying on social-media posts during emergencies.",
    tags: ["Next.js", "PostgreSQL", "Prisma", "Tailwind CSS"],
    featured: false,
    published: false,
    description: `In Bangladesh, urgent blood requests are usually shared on Facebook groups and messenger chains, which is slow and unreliable. BloodLink lets volunteers register as donors and lets anyone search for matching donors near a hospital.

- Search donors by blood group and area
- Donor eligibility based on the last donation date (90-day rule)
- Donors control their visibility and can pause availability
- Request board for urgent needs`,
    architecture: `- Next.js App Router with server-rendered search results
- PostgreSQL with indexes on \`(blood_group, area)\` for fast filtering
- Phone numbers are hidden until a donor accepts a request`,
    challenges: `Balancing reach with privacy: donors want to help but don't want their phone numbers public. Contact details are only shared after the donor accepts a specific request.`,
    liveUrl: null,
    repoUrl: null,
  },
  {
    slug: "mess-expense-splitter",
    title: "Mess Expense Splitter",
    summary:
      "Tracks shared groceries, meals and bills for students living in a shared flat (\"mess\") and calculates who owes whom at the end of the month.",
    tags: ["React", "TypeScript", "Node.js", "PostgreSQL"],
    featured: false,
    published: false,
    description: `Students sharing a mess usually track bazar costs and meal counts in a notebook, which leads to arguments at month-end. This app records each purchase and each member's meal count, then works out a fair per-meal rate and the final settlement.

- Add purchases with who paid
- Daily meal counts per member
- Automatic meal rate and balance calculation
- Monthly summary that can be shared with all members`,
    architecture: `- React front end with optimistic updates
- Node.js REST API with input validation
- PostgreSQL; balances are calculated from the ledger, never stored, so they cannot drift`,
    challenges: `Settling debts with the fewest transfers: instead of everyone paying everyone, the app matches the largest debtor with the largest creditor repeatedly, which keeps the number of payments small.`,
    liveUrl: null,
    repoUrl: null,
  },
  {
    slug: "campus-notice-board",
    title: "Campus Notice Board",
    summary:
      "A single place for department notices, class changes and exam schedules, with filters by department and semester so students stop missing announcements.",
    tags: ["Next.js", "TypeScript", "PostgreSQL", "PWA"],
    category: "COURSE" as const,
    featured: false,
    published: false,
    description: `Important notices are scattered across printed boards, Facebook pages and group chats. This app collects them in one searchable feed.

- Notices filtered by department, semester and type
- Installable as a mobile app (PWA) for quick access
- Admin role for teachers and class representatives to post notices`,
    architecture: `- Next.js with server components and cached notice feeds
- Role-based access control for posting
- Web App Manifest and service worker for installability and offline reading`,
    challenges: `Making sure students actually see time-sensitive notices: pinned and expiring notices keep the feed focused on what matters this week.`,
    liveUrl: null,
    repoUrl: null,
  },
];

export const posts = [
  {
    slug: "prisma-migrations-on-neon-pooled-vs-direct",
    title: "Prisma Migrations on Neon: Pooled vs Direct Connections",
    excerpt:
      "Why `prisma migrate` can fail on a serverless Postgres database, and the two-URL setup that fixes it.",
    tags: ["PostgreSQL", "Prisma", "Neon"],
    publishedAt: new Date(Date.UTC(2026, 11, 1)),
    content: `When I moved this portfolio from a local database to **Neon** (serverless PostgreSQL), my app worked fine but migrations did not. The reason is the difference between a *pooled* and a *direct* connection.

## Two kinds of connection

Neon gives you two connection strings:

| | Host contains | Use for |
| --- | --- | --- |
| Pooled | \`-pooler\` | Your app's queries |
| Direct | no \`-pooler\` | Migrations |

The pooled connection goes through **PgBouncer**, which shares a small number of real database connections between many short-lived serverless functions. That is exactly what a deployed Next.js app needs.

Migrations are different. \`prisma migrate\` holds a lock and runs several statements in one session. A pooler in transaction mode can hand each statement to a different connection, so the migration can hang or fail.

## The fix: two URLs

\`\`\`prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL") // pooled — used by the app
  directUrl = env("DIRECT_URL")   // direct — used by migrate
}
\`\`\`

\`\`\`bash
DATABASE_URL="postgresql://...@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://...@ep-xxx.region.aws.neon.tech/neondb?sslmode=require"
\`\`\`

The only difference is \`-pooler\` in the host name. Prisma automatically uses \`directUrl\` for migrations and \`url\` for everything else.

## Deploying

On Vercel the build runs:

\`\`\`bash
prisma generate && prisma migrate deploy && next build
\`\`\`

\`migrate deploy\` only applies migrations that already exist in the repository — it never creates new ones or resets data, so it is safe to run on every deployment.

## Takeaway

Pooled connections are for many small queries; direct connections are for long sessions like migrations. Keep both URLs in your environment and let Prisma pick the right one.
`,
  },
  {
    slug: "instant-updates-with-cache-tags-nextjs-16",
    title: "Fast Pages, Instant Updates: Cache Tags in Next.js 16",
    excerpt:
      "How I cache every public page of my portfolio and still show dashboard edits immediately — plus the bug that taught me why it matters.",
    tags: ["Next.js", "Caching", "Performance"],
    publishedAt: new Date(Date.UTC(2026, 11, 6)),
    content: `My portfolio's content lives in a database, but most visitors only *read* it. Querying the database on every page view would be wasteful, so every public read is cached.

## Caching a query

With \`cacheComponents: true\` in \`next.config.ts\`, a function can opt into caching with the \`"use cache"\` directive:

\`\`\`ts
import { cacheLife, cacheTag } from "next/cache";

export async function getProfile() {
  "use cache";
  cacheLife("hours"); // keep the result for hours
  cacheTag("profile"); // label it so it can be invalidated
  return prisma.profile.findUnique({ where: { id: "main" } });
}
\`\`\`

The result is reused across requests, so the home page usually doesn't touch the database at all.

## Invalidating on save

Caching for hours would be useless if edits took hours to appear. Every server action that changes content invalidates the matching tag:

\`\`\`ts
"use server";
import { updateTag } from "next/cache";

export async function saveProfile(formData: FormData) {
  await requireAdmin();
  // ...validate and save
  updateTag("profile");
}
\`\`\`

The next visitor gets fresh data, and everyone after them gets the new cached copy.

## The bug that proved the point

I once updated my profile **directly in the database** instead of through the dashboard. The data was correct, yet the home page kept showing the old name. Nothing had called \`updateTag("profile")\`, so the cache had no reason to refresh.

Saving the profile once from the dashboard fixed it instantly. The lesson: when you cache aggressively, **all writes must go through code that invalidates the cache**.

## Takeaway

- Cache reads with \`"use cache"\` and give every query a tag
- Call \`updateTag\` in every mutation that affects that tag
- Treat direct database edits as a cache bypass — they won't show up until the cache expires
`,
  },
  {
    slug: "securing-a-nextjs-admin-dashboard",
    title: "Securing a Next.js Admin Dashboard Without an Auth Library",
    excerpt:
      "Password hashing, JWT sessions in httpOnly cookies, and why a proxy redirect alone is not authorization.",
    tags: ["Security", "Next.js", "TypeScript"],
    publishedAt: new Date(Date.UTC(2026, 11, 12)),
    content: `My portfolio has a single admin user, so a full authentication library felt like overkill. Here is the small, deliberate setup I used instead.

## 1. Never store the password

The seed script stores only a **bcrypt** hash with a cost factor of 12. At login the submitted password is compared against that hash.

\`\`\`ts
import bcrypt from "bcryptjs";

const passwordHash = await bcrypt.hash(password, 12);
const ok = await bcrypt.compare(submitted, user.passwordHash);
\`\`\`

## 2. Sign a session token

After a successful login the server signs a JWT with \`jose\`. The signing secret must be at least 32 characters, and the token expires after 7 days.

\`\`\`ts
const token = await new SignJWT({ email, name })
  .setProtectedHeader({ alg: "HS256" })
  .setSubject(userId)
  .setIssuedAt()
  .setExpirationTime("7d")
  .sign(key);
\`\`\`

When verifying, I pin the algorithm (\`algorithms: ["HS256"]\`) so a token can't choose a weaker one.

## 3. Store it where JavaScript can't read it

\`\`\`ts
cookies().set("session", token, {
  httpOnly: true,                                // not readable by scripts (XSS)
  secure: process.env.NODE_ENV === "production", // HTTPS only in production
  sameSite: "lax",                               // not sent on cross-site POSTs (CSRF)
  path: "/",
});
\`\`\`

## 4. Check twice

\`proxy.ts\` runs before every \`/admin\` request and redirects visitors without a valid session to the login page. That gives a fast, clean experience — but it is only an **optimistic** check.

The real authorization happens inside every admin page and every server action:

\`\`\`ts
export async function deletePost(id: string) {
  await requireAdmin(); // throws/redirects if the session is invalid
  // ...
}
\`\`\`

Server actions are just HTTP endpoints. If authorization only lived in the proxy, a request that reached the action another way could still change data.

## Takeaway

Hash passwords, keep tokens in \`httpOnly\` cookies, pin your JWT algorithm, and verify the session **where the data changes**, not just at the front door.
`,
  },
];
