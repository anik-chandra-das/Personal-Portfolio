import clsx, { type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Estimated reading time in minutes at ~200 words per minute (code counts less). */
export function readingTime(markdown: string) {
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, (block) =>
    block.split(/\s+/).slice(0, Math.ceil(block.split(/\s+/).length / 3)).join(" "),
  );
  const words = withoutCode.replace(/[#>*_`~\-[\]()!]/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function parseTags(input: string) {
  return Array.from(
    new Set(
      input
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    ),
  );
}

export function formatDate(date: Date | string, opts: Intl.DateTimeFormatOptions = { year: "numeric", month: "short", day: "numeric" }) {
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...opts }).format(new Date(date));
}

export function formatMonthYear(date: Date | string) {
  return formatDate(date, { year: "numeric", month: "short" });
}
