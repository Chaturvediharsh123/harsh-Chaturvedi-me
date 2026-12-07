"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Github, Star } from "lucide-react";
import Image from "next/image";
import { Fragment, useMemo, useState } from "react";
import Reveal from "@/components/ui/Reveal";
import Section from "@/components/ui/Section";
import Spotlight from "@/components/ui/Spotlight";
import { featuredProjects, otherProjects, projectCategories } from "@/data/projects";
import { portfolioData } from "@/data/portfolio";
import type { RepoStat } from "@/lib/github";
import { cn, timeAgo } from "@/lib/utils";
import type { Project, ProjectCategory } from "@/types";

type Stats = Record<string, RepoStat>;

const repoUrl = (p: Project) => `${portfolioData.github}/${p.repo}`;

function Pipeline({ steps }: { steps: string[] }) {
  const n = steps.length;
  return (
    <div className="flex w-full items-center" style={{ ["--n" as string]: n }}>
      {steps.map((s, i) => (
        <Fragment key={s}>
          <span
            className="pipe-node shrink-0 rounded-md border border-line-strong bg-elev px-2 py-1 font-mono text-[10px] text-muted sm:px-2.5 sm:text-[11px]"
            style={{ ["--i" as string]: i }}
          >
            {s}
          </span>
          {i < n - 1 && (
            <span className="pipe-wire relative mx-1 h-px min-w-2 flex-1 overflow-hidden bg-line-strong" style={{ ["--i" as string]: i }} />
          )}
        </Fragment>
      ))}
    </div>
  );
}

function Meta({ project, stats }: { project: Project; stats?: RepoStat }) {
  return (
    <span className="flex items-center gap-3 font-mono text-[11px] text-subtle">
      {stats && stats.stars > 0 && (
        <span className="flex items-center gap-1">
          <Star size={11} /> {stats.stars}
        </span>
      )}
      <span suppressHydrationWarning title={stats ? `Last commit ${new Date(stats.pushedAt).toDateString()}` : undefined}>
        {stats ? `updated ${timeAgo(stats.pushedAt)}` : project.year}
      </span>
    </span>
  );
}

function FeaturedCard({ project, stats, index }: { project: Project; stats?: RepoStat; index: number }) {
  const demo = project.demoUrl ?? stats?.homepage ?? undefined;
  return (
    <Reveal delay={(index % 2) * 0.06}>
      <Spotlight className="group overflow-hidden rounded-xl border border-line bg-elev">
        <div className="dot-paper relative flex h-[120px] items-center border-b border-line px-4 sm:px-6">
          {project.image ? (
            <Image src={project.image} alt={`${project.title} screenshot`} fill sizes="680px" className="object-cover" />
          ) : (
            project.pipeline && <Pipeline steps={project.pipeline} />
          )}
          <span className="absolute top-2.5 left-3 font-mono text-[10px] text-subtle">fig. {String(index + 2).padStart(2, "0")}</span>
        </div>

        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <h3 className="text-[16px] font-medium text-fg">{project.title}</h3>
            <Meta project={project} stats={stats} />
          </div>
          <p className="mt-1.5 text-[15.5px] leading-relaxed text-fg/80">{project.tagline}</p>

          <dl className="mt-4 grid gap-3 text-[14.5px] leading-relaxed sm:grid-cols-2 sm:gap-5">
            <div>
              <dt className="mb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">Problem</dt>
              <dd className="text-muted">{project.problem}</dd>
            </div>
            <div>
              <dt className="mb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">How it works</dt>
              <dd className="text-muted">{project.approach}</dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {project.stack.map((s) => (
                <span key={s} className="rounded-md border border-line px-2 py-0.5 font-mono text-[11px] text-muted">
                  {s}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-1">
              {demo && (
                <a
                  href={demo}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] text-muted transition-colors hover:bg-soft hover:text-fg"
                >
                  Live <ArrowUpRight size={13} />
                </a>
              )}
              <a
                href={repoUrl(project)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] text-muted transition-colors hover:bg-soft hover:text-fg"
              >
                <Github size={13} /> Code
              </a>
            </div>
          </div>
        </div>
      </Spotlight>
    </Reveal>
  );
}

export default function Projects({ stats }: { stats: Stats }) {
  const [filter, setFilter] = useState<ProjectCategory | "All">("All");
  const list = useMemo(
    () => (filter === "All" ? otherProjects : otherProjects.filter((p) => p.categories.includes(filter))),
    [filter],
  );
  const filters: (ProjectCategory | "All")[] = ["All", ...projectCategories.filter((c) => otherProjects.some((p) => p.categories.includes(c)))];

  return (
    <Section
      id="projects"
      index="03"
      title="Projects"
      aside={
        <a href={`${portfolioData.github}?tab=repositories`} target="_blank" rel="noreferrer" className="transition-colors hover:text-fg">
          all repos ↗
        </a>
      }
    >
      <div className="space-y-5">
        {featuredProjects.map((p, i) => (
          <FeaturedCard key={p.id} project={p} stats={stats[p.repo]} index={i} />
        ))}
      </div>

      <Reveal className="mt-14 mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">More builds</h3>
        <div className="-mx-1 flex flex-wrap gap-1" role="tablist" aria-label="Filter projects">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={cn("relative rounded-md px-2.5 py-1 text-[12px] transition-colors", filter === f ? "text-fg" : "text-subtle hover:text-muted")}
            >
              {filter === f && <motion.span layoutId="project-filter" className="absolute inset-0 rounded-md border border-line-strong bg-soft" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
              <span className="relative">{f}</span>
            </button>
          ))}
        </div>
      </Reveal>

      <motion.ul layout className="border-t border-line">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p) => {
            const s = stats[p.repo];
            return (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="border-b border-line"
              >
                <a href={repoUrl(p)} target="_blank" rel="noreferrer" className="group -mx-3 flex items-start gap-4 rounded-lg px-3 py-4 transition-colors hover:bg-elev">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[15.5px] font-medium text-fg">{p.title}</span>
                      <ArrowUpRight size={13} className="text-subtle opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </div>
                    <p className="mt-1 text-[14.5px] leading-relaxed text-muted">{p.tagline}</p>
                    <p className="mt-2 font-mono text-[11px] text-subtle">{p.stack.join(" · ")}</p>
                  </div>
                  <span className="hidden shrink-0 pt-0.5 sm:block">
                    <Meta project={p} stats={s} />
                  </span>
                </a>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </motion.ul>
    </Section>
  );
}
