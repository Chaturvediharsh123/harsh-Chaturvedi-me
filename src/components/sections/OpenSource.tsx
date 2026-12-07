import { ArrowUpRight, GitMerge, GitPullRequest, Star } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import Section from "@/components/ui/Section";
import Spotlight from "@/components/ui/Spotlight";
import type { UpstreamRepo } from "@/lib/github";
import { formatDate, formatNumber } from "@/lib/utils";

export default function OpenSource({ repos }: { repos: UpstreamRepo[] }) {
  const prs = repos.flatMap((r) => r.prs);
  const merged = prs.filter((p) => p.state === "merged").length;
  const open = prs.length - merged;

  return (
    <Section
      id="open-source"
      index="02"
      title="Open source"
      aside={
        <span>
          <span className="text-fg">{merged}</span> merged · <span className="text-fg">{open}</span> open · {repos.length} orgs
        </span>
      }
    >
      <Reveal>
        <p className="-mt-2 mb-7 text-[15.5px] leading-relaxed text-muted">
          Pull requests I&apos;ve landed in other people&apos;s codebases. Pulled live from GitHub.
        </p>
      </Reveal>
      <div className="space-y-4">
        {repos.map((repo, i) => (
          <Reveal key={repo.fullName} delay={i * 0.06}>
            <Spotlight className="rounded-xl border border-line bg-elev">
              <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
                <a href={repo.url} target="_blank" rel="noreferrer" className="group flex min-w-0 items-center gap-2.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={repo.avatar} alt="" width={20} height={20} className="h-5 w-5 shrink-0 rounded-[5px] border border-line" loading="lazy" />
                  <span className="truncate font-mono text-[13px] text-fg">
                    <span className="text-muted">{repo.fullName.split("/")[0]}/</span>
                    {repo.fullName.split("/")[1]}
                  </span>
                  <ArrowUpRight size={13} className="shrink-0 text-subtle opacity-0 transition-opacity group-hover:opacity-100" />
                </a>
                <div className="flex shrink-0 items-center gap-3 font-mono text-[11px] text-subtle">
                  {repo.language && <span className="hidden sm:inline">{repo.language}</span>}
                  <span className="flex items-center gap-1">
                    <Star size={11} /> {formatNumber(repo.stars)}
                  </span>
                </div>
              </div>
              <ul className="divide-y divide-line">
                {repo.prs.map((pr) => (
                  <li key={pr.url}>
                    <a href={pr.url} target="_blank" rel="noreferrer" className="group flex items-start gap-3 px-4 py-3 transition-colors hover:bg-soft/60">
                      {pr.state === "merged" ? (
                        <GitMerge size={15} className="mt-0.5 shrink-0 text-accent-text" aria-label="Merged" />
                      ) : (
                        <GitPullRequest size={15} className="mt-0.5 shrink-0 text-muted" aria-label="Open" />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] leading-snug text-muted transition-colors group-hover:text-fg">{pr.title}</span>
                        <span className="mt-1 block font-mono text-[10.5px] text-subtle sm:hidden">
                          {pr.number ? `#${pr.number} · ` : ""}
                          {pr.state} · {formatDate(pr.date)}
                        </span>
                      </span>
                      <span className="hidden shrink-0 gap-2 font-mono text-[10.5px] text-subtle sm:flex">
                        {pr.number ? <span>#{pr.number}</span> : null}
                        <span>
                          {pr.state === "merged" ? "merged" : "open"} · {formatDate(pr.date)}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </Spotlight>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
