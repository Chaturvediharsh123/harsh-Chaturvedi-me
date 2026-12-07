import Reveal from "@/components/ui/Reveal";
import Section from "@/components/ui/Section";
import { portfolioData } from "@/data/portfolio";

export default function Skills() {
  return (
    <Section id="skills" index="05" title="Skills">
      <dl className="divide-y divide-line border-y border-line">
        {portfolioData.skills.map((g, i) => (
          <Reveal key={g.label} delay={i * 0.04}>
            <div className="flex flex-col gap-2.5 py-4 sm:flex-row sm:items-baseline sm:gap-6">
              <dt className="w-32 shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">{g.label}</dt>
              <dd className="flex flex-wrap gap-1.5">
                {g.items.map((s) => (
                  <span
                    key={s}
                    className="rounded-md border border-line bg-elev px-2.5 py-1 text-[13px] text-muted transition-colors duration-200 hover:border-accent/60 hover:text-fg"
                  >
                    {s}
                  </span>
                ))}
              </dd>
            </div>
          </Reveal>
        ))}
      </dl>
    </Section>
  );
}
