"use client";

import { GitCommitHorizontal, GitMerge, GitPullRequest, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Reveal from "@/components/ui/Reveal";
import Section from "@/components/ui/Section";
import { portfolioData } from "@/data/portfolio";
import type { ActivityItem, ContributionCalendar, ContributionDay } from "@/lib/github";
import { cn, timeAgo } from "@/lib/utils";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LEVEL_BG = [
  "bg-line",
  "bg-accent/25",
  "bg-accent/50",
  "bg-accent/75",
  "bg-accent",
];

const fmtDay = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function Graph({ calendar }: { calendar: ContributionCalendar }) {
  const ref = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [hover, setHover] = useState<ContributionDay | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setInView(true), io.disconnect()), { threshold: 0.3 });
    io.observe(el);
    // On narrow screens, start scrolled to the most recent weeks.
    if (scrollRef.current) scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    return () => io.disconnect();
  }, []);

  // Month labels at the first week that starts a new month.
  const labels: { col: number; text: string }[] = [];
  calendar.weeks.forEach((week, col) => {
    const first = week.find(Boolean);
    if (!first) return;
    const m = Number(first.date.slice(5, 7)) - 1;
    const prev = labels[labels.length - 1];
    if (!prev || prev.text !== MONTHS[m]) {
      if (!prev || col - prev.col >= 3) labels.push({ col, text: MONTHS[m] });
    }
  });

  return (
    <div ref={ref}>
      <div ref={scrollRef} className="-mx-1 overflow-x-auto px-1 pb-2 [scrollbar-width:none]">
        <div className={cn("relative inline-block min-w-full", inView && "contrib-in")} onMouseLeave={() => setHover(null)}>
          <div className="relative mb-2 h-3 font-mono text-[10px] text-subtle">
            {labels.map((l) => (
              <span key={`${l.col}-${l.text}`} className="absolute" style={{ left: l.col * 12 }}>
                {l.text}
              </span>
            ))}
          </div>
          <div className="flex gap-[3px]">
            {calendar.weeks.map((week, w) => (
              <div key={w} className="flex flex-col gap-[3px]">
                {week.map((day, d) =>
                  day ? (
                    <span
                      key={day.date}
                      onMouseEnter={() => setHover(day)}
                      className={cn("contrib-cell block h-[9px] w-[9px] rounded-[2px] transition-[outline] hover:outline hover:outline-1 hover:outline-fg/60", LEVEL_BG[Math.min(4, day.level)])}
                      style={{ ["--w" as string]: w, ["--d" as string]: d }}
                      aria-label={`${day.count} contributions on ${fmtDay(day.date)}`}
                    />
                  ) : (
                    <span key={`e-${w}-${d}`} className="block h-[9px] w-[9px]" />
                  ),
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-subtle">
        <span className="min-h-4 text-muted" aria-live="polite">
          {hover ? (
            <>
              <span className="text-fg">{hover.count || "No"}</span> contribution{hover.count === 1 ? "" : "s"} on {fmtDay(hover.date)}
            </>
          ) : (
            "Hover a day"
          )}
        </span>
        <span className="flex items-center gap-1.5">
          less
          {LEVEL_BG.map((c) => (
            <span key={c} className={cn("h-[9px] w-[9px] rounded-[2px]", c)} />
          ))}
          more
        </span>
      </div>
    </div>
  );
}

const ICONS = { push: GitCommitHorizontal, pr: GitPullRequest, create: Plus, star: Plus };

export default function Activity({
  calendar,
  activity,
  publicRepos,
}: {
  calendar: ContributionCalendar | null;
  activity: ActivityItem[];
  publicRepos: number | null;
}) {
  const stats = calendar
    ? [
        { label: "longest streak", value: `${calendar.longestStreak} days` },
        { label: "current streak", value: `${calendar.currentStreak} days` },
        { label: "most in one day", value: calendar.bestDay ? `${calendar.bestDay.count}` : "—" },
        { label: "public repos", value: publicRepos ? String(publicRepos) : "—" },
      ]
    : null;

  return (
    <Section
      id="activity"
      index="04"
      title="Activity"
      aside={
        <a href={portfolioData.github} target="_blank" rel="noreferrer" className="transition-colors hover:text-fg">
          @{portfolioData.githubUser} ↗
        </a>
      }
    >
      {stats && (
        <Reveal className="mb-7 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-elev px-4 py-3.5">
              <p className="font-serif text-[1.6rem] leading-none text-fg tabular-nums">{s.value}</p>
              <p className="mt-2 font-mono text-[10.5px] text-subtle">{s.label}</p>
            </div>
          ))}
        </Reveal>
      )}

      {calendar ? (
        <Reveal>
          <Graph calendar={calendar} />
        </Reveal>
      ) : (
        <p className="text-sm text-muted">GitHub activity is unavailable right now.</p>
      )}

      {activity.length > 0 && (
        <Reveal className="mt-10">
          <h3 className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">Recently</h3>
          <ul className="relative space-y-0.5">
            {activity.map((a) => {
              const Icon = a.kind === "pr" && a.text.startsWith("Merged") ? GitMerge : ICONS[a.kind];
              return (
                <li key={a.id}>
                  <a href={a.url} target="_blank" rel="noreferrer" className="group -mx-3 flex items-start gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-elev">
                    <Icon size={14} className="mt-[3px] shrink-0 text-subtle group-hover:text-accent-text" />
                    <span className="min-w-0 flex-1 text-[14.5px] leading-snug text-muted">
                      {a.text} <span className="font-mono text-[12.5px] text-fg">{a.repo.replace(`${portfolioData.githubUser}/`, "")}</span>
                    </span>
                    <span suppressHydrationWarning className="shrink-0 pt-px font-mono text-[11px] text-subtle">
                      {timeAgo(a.date)}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </Reveal>
      )}
    </Section>
  );
}
