export const GITHUB_USER = "Chaturvediharsh123";
const REVALIDATE = 3600; // refresh GitHub data at most once an hour

/** Pull requests to repositories with fewer stars than this are left out (friends' repos, tests). */
const MIN_UPSTREAM_STARS = 20;
/** Pull request URLs to hide even when they qualify. */
const HIDDEN_PRS: string[] = [];

function apiHeaders(): HeadersInit {
  const token = process.env.GITHUB_TOKEN;
  return {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio-site",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { headers: apiHeaders(), next: { revalidate: REVALIDATE } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/* ── Contribution calendar ──────────────────────────────────────────────── */

export type ContributionDay = { date: string; count: number; level: number };

export interface ContributionCalendar {
  total: number;
  /** Columns of 7 days, Sunday first. Empty slots are null. */
  weeks: (ContributionDay | null)[][];
  longestStreak: number;
  currentStreak: number;
  bestDay: ContributionDay | null;
  activeDays: number;
}

/**
 * Reads the public contribution graph GitHub renders on profile pages.
 * No token needed; private contributions show only if enabled on the profile.
 */
export async function getContributionCalendar(): Promise<ContributionCalendar | null> {
  try {
    const res = await fetch(`https://github.com/users/${GITHUB_USER}/contributions`, {
      headers: { "User-Agent": "portfolio-site" },
      next: { revalidate: REVALIDATE },
    });
    if (!res.ok) return null;
    const html = await res.text();

    const tips = new Map<string, number>();
    for (const m of html.matchAll(/for="(contribution-day-component-[\d-]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
      const n = /^(\d+) contribution/.exec(m[2].trim());
      tips.set(m[1], n ? Number(n[1]) : 0);
    }

    const days: ContributionDay[] = [];
    for (const m of html.matchAll(/<td[^>]*?data-date="([\d-]+)"[^>]*?id="([^"]+)"[^>]*?data-level="(\d)"/g)) {
      days.push({ date: m[1], count: tips.get(m[2]) ?? 0, level: Number(m[3]) });
    }
    if (days.length === 0) return null;
    days.sort((a, b) => a.date.localeCompare(b.date));

    const weeks: (ContributionDay | null)[][] = [];
    const firstDow = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
    let week: (ContributionDay | null)[] = Array(firstDow).fill(null);
    for (const day of days) {
      week.push(day);
      if (week.length === 7) {
        weeks.push(week);
        week = [];
      }
    }
    if (week.length) weeks.push([...week, ...Array(7 - week.length).fill(null)]);

    let longest = 0;
    let run = 0;
    for (const d of days) {
      run = d.count > 0 ? run + 1 : 0;
      longest = Math.max(longest, run);
    }
    // Current streak: today may not have activity yet, so start from yesterday if needed.
    let current = 0;
    let i = days.length - 1;
    if (days[i].count === 0) i -= 1;
    for (; i >= 0 && days[i].count > 0; i--) current++;

    const bestDay = days.reduce<ContributionDay | null>((best, d) => (!best || d.count > best.count ? d : best), null);

    return {
      total: days.reduce((s, d) => s + d.count, 0),
      weeks,
      longestStreak: longest,
      currentStreak: current,
      bestDay: bestDay && bestDay.count > 0 ? bestDay : null,
      activeDays: days.filter((d) => d.count > 0).length,
    };
  } catch {
    return null;
  }
}

/* ── Open source pull requests ──────────────────────────────────────────── */

export interface UpstreamPR {
  title: string;
  url: string;
  number: number;
  state: "merged" | "open";
  date: string;
}

export interface UpstreamRepo {
  fullName: string;
  url: string;
  stars: number;
  language: string | null;
  avatar: string;
  description: string | null;
  prs: UpstreamPR[];
}

// Used when the GitHub API is rate-limited or unreachable. Checked December 2026.
const FALLBACK_OPEN_SOURCE: UpstreamRepo[] = [
  {
    fullName: "llvm/llvm-project",
    url: "https://github.com/llvm/llvm-project",
    stars: 41732,
    language: "LLVM",
    avatar: "https://avatars.githubusercontent.com/u/17149993?v=4",
    description: "The LLVM compiler infrastructure project.",
    prs: [
      {
        title: "[MLIR] Handle oversized coefficients in floor-div detection",
        url: "https://github.com/llvm/llvm-project/pull/241951",
        number: 241951,
        state: "open",
        date: "2026-11-12",
      },
    ],
  },
  {
    fullName: "google/benchmark",
    url: "https://github.com/google/benchmark",
    stars: 10558,
    language: "C++",
    avatar: "https://avatars.githubusercontent.com/u/1342004?v=4",
    description: "A microbenchmark support library.",
    prs: [
      {
        title: "Fix 64-bit iteration-count parsing on Windows",
        url: "https://github.com/google/benchmark/pull/2407",
        number: 2407,
        state: "merged",
        date: "2026-11-30",
      },
      {
        title: "Pass State to ProfilerManager via new WithState hooks",
        url: "https://github.com/google/benchmark/pull/2313",
        number: 2313,
        state: "merged",
        date: "2026-10-01",
      },
    ],
  },
  {
    fullName: "SynapseKit/SynapseKit",
    url: "https://github.com/SynapseKit/SynapseKit",
    stars: 23,
    language: "Python",
    avatar: "https://avatars.githubusercontent.com/u/267424546?v=4",
    description: "Async-first Python framework for LLM applications.",
    prs: [
      {
        title: "Added imagegen tool",
        url: "https://github.com/SynapseKit/SynapseKit/pull/541",
        number: 541,
        state: "merged",
        date: "2026-04-14",
      },
    ],
  },
];

type SearchItem = {
  title: string;
  html_url: string;
  number: number;
  state: string;
  created_at: string;
  repository_url: string;
  pull_request?: { merged_at: string | null };
};

type RepoInfo = {
  full_name: string;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  description: string | null;
  owner: { avatar_url: string };
};

export async function getOpenSource(): Promise<{ repos: UpstreamRepo[]; live: boolean }> {
  const search = await getJson<{ items: SearchItem[] }>(
    `https://api.github.com/search/issues?q=${encodeURIComponent(
      `author:${GITHUB_USER} type:pr -user:${GITHUB_USER}`,
    )}&per_page=100&sort=created&order=desc`,
  );
  if (!search?.items) return { repos: FALLBACK_OPEN_SOURCE, live: false };

  const byRepo = new Map<string, UpstreamPR[]>();
  for (const item of search.items) {
    if (HIDDEN_PRS.includes(item.html_url)) continue;
    const merged = Boolean(item.pull_request?.merged_at);
    if (!merged && item.state !== "open") continue; // skip closed-without-merge
    const repo = item.repository_url.split("/repos/")[1];
    const list = byRepo.get(repo) ?? [];
    list.push({
      title: item.title,
      url: item.html_url,
      number: item.number,
      state: merged ? "merged" : "open",
      date: (item.pull_request?.merged_at ?? item.created_at).slice(0, 10),
    });
    byRepo.set(repo, list);
  }

  const infos = await Promise.all([...byRepo.keys()].map((r) => getJson<RepoInfo>(`https://api.github.com/repos/${r}`)));
  const repos: UpstreamRepo[] = [];
  [...byRepo.entries()].forEach(([name, prs], i) => {
    const info = infos[i];
    const fallback = FALLBACK_OPEN_SOURCE.find((f) => f.fullName === name);
    const stars = info?.stargazers_count ?? fallback?.stars ?? 0;
    if (stars < MIN_UPSTREAM_STARS) return;
    repos.push({
      fullName: info?.full_name ?? name,
      url: info?.html_url ?? `https://github.com/${name}`,
      stars,
      language: info?.language ?? fallback?.language ?? null,
      avatar: info?.owner.avatar_url ?? fallback?.avatar ?? `https://github.com/${name.split("/")[0]}.png`,
      description: info?.description ?? fallback?.description ?? null,
      prs: prs.sort((a, b) => b.date.localeCompare(a.date)),
    });
  });

  if (repos.length === 0) return { repos: FALLBACK_OPEN_SOURCE, live: false };
  repos.sort((a, b) => b.stars - a.stars);
  return { repos, live: true };
}

/* ── Own repositories and recent activity ──────────────────────────────── */

export interface RepoStat {
  stars: number;
  pushedAt: string;
  language: string | null;
  homepage: string | null;
}

export async function getRepoStats(): Promise<{ stats: Record<string, RepoStat>; publicRepos: number } | null> {
  const repos = await getJson<
    { name: string; fork: boolean; stargazers_count: number; pushed_at: string; language: string | null; homepage: string | null }[]
  >(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`);
  if (!repos) return null;
  const stats: Record<string, RepoStat> = {};
  for (const r of repos) {
    stats[r.name] = { stars: r.stargazers_count, pushedAt: r.pushed_at, language: r.language, homepage: r.homepage || null };
  }
  return { stats, publicRepos: repos.filter((r) => !r.fork).length };
}

export interface ActivityItem {
  id: string;
  kind: "push" | "pr" | "create" | "star";
  text: string;
  repo: string;
  url: string;
  date: string;
}

type GhEvent = {
  id: string;
  type: string;
  created_at: string;
  repo: { name: string };
  payload: {
    size?: number;
    commits?: unknown[];
    ref?: string;
    ref_type?: string;
    action?: string;
    pull_request?: { title?: string; html_url?: string; merged?: boolean; number?: number };
  };
};

export async function getRecentActivity(limit = 6): Promise<ActivityItem[]> {
  const events = await getJson<GhEvent[]>(`https://api.github.com/users/${GITHUB_USER}/events/public?per_page=50`);
  if (!events) return [];
  const items: ActivityItem[] = [];
  const seenPush = new Set<string>();

  for (const e of events) {
    const repo = e.repo.name;
    const repoUrl = `https://github.com/${repo}`;
    if (e.type === "PushEvent") {
      // Collapse several pushes to the same repo on the same day into one line.
      const key = `${repo}@${e.created_at.slice(0, 10)}`;
      if (seenPush.has(key)) continue;
      seenPush.add(key);
      const n = e.payload.size ?? e.payload.commits?.length;
      items.push({
        id: e.id,
        kind: "push",
        text: n ? `Pushed ${n} commit${n === 1 ? "" : "s"} to` : "Pushed to",
        repo,
        url: repoUrl,
        date: e.created_at,
      });
    } else if (e.type === "PullRequestEvent" && e.payload.pull_request) {
      const pr = e.payload.pull_request;
      const action = e.payload.action === "closed" ? (pr.merged ? "Merged" : null) : e.payload.action === "opened" ? "Opened" : null;
      if (!action) continue;
      items.push({
        id: e.id,
        kind: "pr",
        text: `${action} a pull request${pr.title ? `: “${pr.title}”` : ""} in`,
        repo,
        url: pr.html_url ?? repoUrl,
        date: e.created_at,
      });
    } else if (e.type === "CreateEvent" && e.payload.ref_type === "repository") {
      items.push({ id: e.id, kind: "create", text: "Created", repo, url: repoUrl, date: e.created_at });
    }
    if (items.length >= limit) break;
  }
  return items;
}
