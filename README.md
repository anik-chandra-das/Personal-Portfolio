# Personal Portfolio — Next.js · PostgreSQL · Prisma

A production-grade, database-driven personal portfolio with a secure admin dashboard.
Every piece of content — profile, resume, experience & education, skills, projects and
blog posts — is stored in PostgreSQL and edited from the dashboard. Nothing personal is hardcoded.

## Features

### Public site
- **Adaptive hero & navigation:** sticky navbar that collapses into an accessible drawer on mobile (focus trap, `Esc` to close, scroll lock), a hero with a **typing effect** (respects `prefers-reduced-motion`), and a **downloadable resume**.
- **Resume:** upload a PDF from the dashboard and `/resume` shows it in an embedded viewer with a download button. With no upload, `/resume` renders a **printable resume generated from the database** (Print / Save as PDF).
- **Experience & education timeline:** chronological and responsive, with an Experience/Education filter and **expandable details** for each entry.
- **Project showcase:** loaded from the database, with **search** and **multi-tag filtering** (AND semantics). Filters are mirrored to the URL, so filtered views can be shared. Each project has a **dedicated route** with architecture notes, challenges, the live demo link and the GitHub repo.
- **Technical blog:** Markdown (GFM tables, lists, etc.) with **syntax-highlighted code blocks**, an **estimated reading time**, **category tags** with filtering, and a **view counter**.
- **Contact form:** validated with Zod on the server and protected by a honeypot. Messages are stored in the database.
- **GitHub integration:** your top repositories from the GitHub REST API, plus the **contribution graph** from the GraphQL API when a token is set.
- **Theme engine:** dark and light mode, defaulting to the OS preference, with a toggle that cycles light → dark → system.
- **Responsive:** designed mobile-first and verified at 375 px with no horizontal overflow.

### Admin dashboard (`/admin`)
- **Authentication:** bcrypt-hashed passwords (cost 12), a signed **JWT (HS256)** in an `httpOnly`, `sameSite=lax`, `secure` cookie, login throttling, and constant-time comparison for unknown emails. `src/proxy.ts` redirects signed-out visitors before the page renders, and every page and server action **re-verifies** the session (`requireAdmin()`).
- **Profile & resume:** edit your name, role, typing-effect phrases, tagline, about text, location, email, social links and "open to work" badge, and upload or replace/remove your **resume PDF** (the server checks the file's magic bytes, not just its MIME type).
- **Full CRUD:**
  - **Projects:** cover-image upload (Vercel Blob in production, local disk in development), tags, featured/published flags, and Markdown editors with live preview.
  - **Blog posts:** a **live Markdown preview** (side by side on desktop, Write/Preview tabs on mobile), a live reading-time estimate, draft/publish, and a cover image.
  - **Skills:** proficiency levels (0–100), grouped by category.
  - **Experience & education timeline:** dates, a "current" flag, and bullet-point details.
- **Message inbox:** view messages, filter to unread, mark read/unread (opening a message marks it read), mark all read, reply by email, and delete.
- **Analytics:** total page views, a 14-day traffic chart, top pages, the **most-viewed project** and post, and the **unread messages** count.

## Tech stack & database choice

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Components, Server Actions, Cache Components) |
| Language | TypeScript (strict) |
| Database | **PostgreSQL**: local Postgres in development, **Neon** (serverless Postgres) on Vercel |
| ORM | Prisma 6 (schema, migrations, seed) |
| Auth | `jose` (JWT) + `bcryptjs` |
| Styling | Tailwind CSS v4 + `@tailwindcss/typography`, `next-themes` |
| Markdown | `react-markdown` + `remark-gfm` + `rehype-highlight` + `rehype-slug` |
| Uploads | Vercel Blob (production), local `public/uploads` (development) |
| Validation | Zod |

**Why PostgreSQL?** The data is relational: projects, posts, skills, timeline entries, messages and analytics, all with clear shapes. Postgres also has native **array columns** (used for tags and timeline details, so tag filtering needs no join tables), proper `DATE` types for daily analytics rollups, and atomic `UPDATE … SET views = views + 1` increments for counters. It is free on Vercel via **Neon**, a serverless Postgres with connection pooling made for serverless functions. **Prisma** adds type-safe queries, versioned migrations and a seed script.

**Caching strategy:** public pages read through cached functions (`'use cache'` + `cacheTag`), so visitors are served from cache and the database isn't queried on every request. Each admin mutation calls `updateTag(...)`, so changes go live immediately. View counters and analytics are always read fresh inside `<Suspense>`.

## Project structure

```
prisma/
  schema.prisma        # data model
  migrations/          # versioned SQL migrations
  seed.ts              # admin user + profile + sample content
src/
  proxy.ts             # optimistic /admin route protection
  actions/             # server actions: auth, contact, admin CRUD
  app/
    (site)/            # public site: home, projects, blog
    resume/            # uploaded-PDF viewer or generated printable resume
    admin/login/       # sign-in
    admin/(dash)/      # protected dashboard pages
    api/track, api/views  # page-view & content-view counters
  components/          # UI (home, projects, blog, admin, layout)
  config/site.ts       # default profile (seed/fallback) + nav links
  lib/                 # prisma, auth/jwt, cached data layer, github, upload, utils
```

## Local setup

**Prerequisites:** Node.js 20+ and PostgreSQL 14+ (or a free [Neon](https://neon.tech) database).

```bash
# 1. Install dependencies (also runs `prisma generate`)
npm install

# 2. Configure environment
cp .env.example .env
#   - set DATABASE_URL and DIRECT_URL (for local Postgres both can be the same), e.g.
#     postgresql://USER@localhost:5432/portfolio_dev
#   - generate a JWT secret:  openssl rand -base64 48
#   - choose ADMIN_EMAIL / ADMIN_PASSWORD

# 3. Create the database (local Postgres) and apply migrations
createdb portfolio_dev
npm run db:migrate

# 4. Seed the admin user, profile and sample content
npm run db:seed

# 5. Start the dev server
npm run dev
```

Open http://localhost:3000 for the site and http://localhost:3000/admin for the dashboard.

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` · `npm run typecheck` | ESLint · TypeScript |
| `npm run db:migrate` | Create/apply a migration in development |
| `npm run db:deploy` | Apply migrations in production |
| `npm run db:seed` | Seed or refresh the admin user (sample content is only added to an empty DB) |
| `npm run db:studio` | Browse data in Prisma Studio |

### Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | ✅ | Postgres connection string (the **pooled** URL on Neon) |
| `DIRECT_URL` | ✅ | Direct (non-pooled) URL, used by migrations |
| `JWT_SECRET` | ✅ | At least 32 characters, used to sign admin sessions |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | for seeding | The admin account created or updated by `db:seed` |
| `BLOB_READ_WRITE_TOKEN` | production | Vercel Blob token for image and resume uploads |
| `GITHUB_USERNAME` | optional | Shows your repositories |
| `GITHUB_TOKEN` | optional | Enables the contribution graph (a token with no scopes is enough) |
| `SITE_URL` | recommended | Canonical URL, used for metadata |

## Deploying to Vercel

1. Push this repository to GitHub and **import it in Vercel**.
2. In the Vercel project, open **Storage** and add:
   - **Neon Postgres**, which sets `DATABASE_URL` (pooled). Also add `DIRECT_URL` with the non-pooled URL Neon provides (`DATABASE_URL_UNPOOLED`).
   - **Blob**, which sets `BLOB_READ_WRITE_TOKEN`.
3. Add `JWT_SECRET`, `GITHUB_USERNAME`, an optional `GITHUB_TOKEN`, and `SITE_URL` under **Settings → Environment Variables**.
4. Set the **Build Command** to `npm run vercel-build`. It runs `prisma generate && prisma migrate deploy && next build`, so migrations are applied on every deploy.
5. Seed production once from your machine:
   ```bash
   DATABASE_URL="<neon direct url>" DIRECT_URL="<neon direct url>" \
   ADMIN_EMAIL="you@example.com" ADMIN_PASSWORD="<strong password>" npm run db:seed
   ```
6. Open `/admin`, sign in, and replace the sample content with your own (Profile & Resume first).

## Security notes

- Passwords are hashed with bcrypt (cost 12), and sessions are stateless JWTs in `httpOnly` cookies.
- Authorization is checked in **every** server action, not only in the proxy.
- All input is validated with Zod. Markdown is rendered **without raw HTML**, so posts can't inject scripts.
- Uploads are type- and size-checked (4 MB), and PDFs are verified by magic bytes.
- The login is throttled per IP and email, and redirects after login only go to `/admin` paths.
- Security headers are set: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` and `Permissions-Policy`.
