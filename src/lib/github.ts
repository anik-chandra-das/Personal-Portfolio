import "server-only";
import { cacheLife, cacheTag } from "next/cache";

export type Repo = {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  updated_at: string;
};

export type ContributionDay = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };
export type Contributions = { total: number; weeks: ContributionDay[][] };

const username = () => process.env.GITHUB_USERNAME;

function headers(): HeadersInit {
  const h: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-site" };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

/** Most recently pushed public, non-fork repositories. Cached for an hour. */
export async function getRepos(limit = 6): Promise<Repo[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("github");
  const user = username();
  if (!user) return [];
  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?sort=pushed&per_page=30`, { headers: headers() });
    if (!res.ok) return [];
    const repos = (await res.json()) as (Repo & { fork: boolean })[];
    return repos
      .filter((r) => !r.fork)
      .sort((a, b) => b.stargazers_count - a.stargazers_count || +new Date(b.updated_at) - +new Date(a.updated_at))
      .slice(0, limit)
      .map(({ id, name, description, html_url, stargazers_count, forks_count, language, updated_at }) => ({ id, name, description, html_url, stargazers_count, forks_count, language, updated_at }));
  } catch {
    return [];
  }
}

const LEVELS: Record<string, ContributionDay["level"]> = {
  NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4,
};

/** Last year's contribution calendar via the GraphQL API (requires GITHUB_TOKEN). */
export async function getContributions(): Promise<Contributions | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("github");
  const user = username();
  if (!user || !process.env.GITHUB_TOKEN) return null;
  const query = `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar {
    totalContributions weeks { contributionDays { date contributionCount contributionLevel } } } } } }`;
  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { ...headers(), "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { login: user } }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const cal = json?.data?.user?.contributionsCollection?.contributionCalendar;
    if (!cal) return null;
    return {
      total: cal.totalContributions,
      weeks: cal.weeks.map((w: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }) =>
        w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, level: LEVELS[d.contributionLevel] ?? 0 })),
      ),
    };
  } catch {
    return null;
  }
}
