import Reveal from "@/components/ui/Reveal";
import Section from "@/components/ui/Section";
import { portfolioData } from "@/data/portfolio";

export default function Experience() {
  return (
    <Section id="experience" index="01" title="Experience">
      <ol className="space-y-9">
        {portfolioData.experiences.map((exp, i) => (
          <li key={exp.id}>
            <Reveal delay={i * 0.05} className="grid gap-2 sm:grid-cols-[132px_1fr] sm:gap-6">
              <span className="pt-1 font-mono text-[11px] leading-relaxed text-subtle">{exp.period}</span>
              <div>
                <h3 className="flex items-center gap-2.5 text-[16px] font-medium text-fg">
                  {exp.role ?? exp.organization}
                  {/Present/.test(exp.period) && (
                    <span className="rounded-full border border-accent/40 px-2 py-px font-mono text-[10px] font-normal text-accent-text">now</span>
                  )}
                </h3>
                {(exp.role || exp.location) && (
                  <p className="mt-0.5 text-[15.5px] text-muted">
                    {exp.role ? exp.organization : null}
                    {exp.location ? <span className="text-subtle">{exp.role ? " · " : ""}{exp.location}</span> : null}
                  </p>
                )}
                {exp.points.length > 0 && (
                <ul className="mt-3.5 space-y-2 text-[15.5px] leading-relaxed text-muted">
                  {exp.points.map((p) => (
                    <li key={p} className="relative pl-4 before:absolute before:top-[0.7em] before:left-0 before:h-px before:w-2 before:bg-subtle">
                      {p}
                    </li>
                  ))}
                </ul>
                )}
                {exp.stack.length > 0 && <p className="mt-3.5 font-mono text-[11px] text-subtle">{exp.stack.join("  ·  ")}</p>}
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
