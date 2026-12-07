import { Trophy } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import Section from "@/components/ui/Section";
import Spotlight from "@/components/ui/Spotlight";
import { portfolioData } from "@/data/portfolio";

export default function Achievements() {
  return (
    <Section id="achievements" index="06" title="Hackathons">
      <div className="grid gap-3 sm:grid-cols-2">
        {portfolioData.achievements.map((a, i) => (
          <Reveal key={a.event} delay={i * 0.06}>
            <Spotlight className="h-full rounded-xl border border-line bg-elev p-5">
              <Trophy size={16} className="text-accent-text" />
              <p className="mt-4 text-[15px] font-medium text-fg">{a.title}</p>
              <p className="mt-0.5 text-[14.5px] text-muted">{a.event}</p>
              <p className="mt-3 text-[13px] leading-relaxed text-subtle">{a.description}</p>
            </Spotlight>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
