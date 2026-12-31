import { GitFork, Star } from "lucide-react";
import { getContributions, getRepos } from "@/lib/github";
import { GithubIcon } from "@/components/ui/brand-icons";
import { cn } from "@/lib/utils";

const LEVEL_CLASS = ["bg-surface-2", "bg-accent/25", "bg-accent/50", "bg-accent/75", "bg-accent"];

export async function GithubActivity() {
  const [repos, contributions] = await Promise.all([getRepos(), getContributions()]);
  const user = process.env.GITHUB_USERNAME;
  if (!user || (!repos.length && !contributions)) {
    return <p className="text-muted">GitHub activity is unavailable right now.</p>;
  }

  return (
    <div className="grid min-w-0 gap-6">
      {contributions && (
        <div className="card min-w-0 p-5">
          <p className="mb-4 text-sm text-muted">
            <span className="font-semibold text-fg">{contributions.total.toLocaleString("en-US")}</span> contributions in the last year
          </p>
          {/* Scrolls inside its own box on small screens — never overflows the page. */}
          <div className="overflow-x-auto pb-2">
            <div className="flex w-max gap-[3px]" role="img" aria-label={`${contributions.total} GitHub contributions in the last year`}>
              {contributions.weeks.map((week, i) => (
                <div key={i} className="flex flex-col gap-[3px]">
                  {week.map((d) => (
                    <span key={d.date} title={`${d.count} contributions on ${d.date}`} className={cn("h-[11px] w-[11px] rounded-[2px]", LEVEL_CLASS[d.level])} />
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2 flex items-center justify-end gap-1 text-xs text-muted" aria-hidden>
            Less {LEVEL_CLASS.map((c) => <span key={c} className={cn("h-[11px] w-[11px] rounded-[2px]", c)} />)} More
          </div>
        </div>
      )}

      {repos.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {repos.map((r) => (
            <li key={r.id} className="min-w-0">
              <a href={r.html_url} target="_blank" rel="noreferrer" className="card flex h-full min-w-0 flex-col p-5 transition hover:border-accent/60">
                <span className="flex min-w-0 items-center gap-2 font-semibold">
                  <GithubIcon className="h-4 w-4 shrink-0 text-muted" /> <span className="truncate">{r.name}</span>
                </span>
                <span className="mt-2 flex-1 break-words text-sm text-muted">{r.description ?? "No description provided."}</span>
                <span className="mt-4 flex items-center gap-4 text-xs text-muted">
                  {r.language && <span>{r.language}</span>}
                  <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5" aria-hidden /> {r.stargazers_count}</span>
                  <span className="inline-flex items-center gap-1"><GitFork className="h-3.5 w-3.5" aria-hidden /> {r.forks_count}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}

      <a href={`https://github.com/${user}`} target="_blank" rel="noreferrer" className="btn-outline w-fit">
        <GithubIcon className="h-4 w-4" /> View full GitHub profile
      </a>
    </div>
  );
}
