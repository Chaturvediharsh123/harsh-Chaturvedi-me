import { ArrowUpRight, Mail } from "lucide-react";
import BookCall from "@/components/ui/BookCall";
import CopyEmail from "@/components/ui/CopyEmail";
import LocalTime from "@/components/ui/LocalTime";
import Magnetic from "@/components/ui/Magnetic";
import Reveal from "@/components/ui/Reveal";
import Section from "@/components/ui/Section";
import { portfolioData as d } from "@/data/portfolio";

export default function Contact() {
  return (
    <Section id="contact" index="07" title="Contact">
      <Reveal>
        <p className="max-w-lg font-serif text-[clamp(2rem,5vw,2.8rem)] leading-[1.08] tracking-[-0.01em] text-fg">
          Building something with AI? <em className="text-muted">I&apos;d like to hear about it.</em>
        </p>
        <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-muted">
          Internships, full-time roles, open source, or a hackathon team. Pick a time that works for you, or drop me an email. It&apos;s{" "}
          <LocalTime timeZone={d.timezone} className="font-mono text-fg tabular-nums" /> for me right now.
        </p>
      </Reveal>
      <Reveal delay={0.08} className="mt-7 flex flex-wrap items-center gap-2.5">
        <Magnetic>
          <BookCall
            label="Book a call · 15 or 30 min"
            className="group inline-flex h-11 items-center gap-2 rounded-full bg-fg px-5 text-sm font-medium text-bg transition-opacity hover:opacity-90"
          />
        </Magnetic>
        <a
          href={`mailto:${d.email}`}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-line-strong px-4 text-sm text-muted transition-colors hover:text-fg"
        >
          <Mail size={15} /> Email me
        </a>
        <CopyEmail
          email={d.email}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-sm text-muted transition-colors hover:border-line-strong hover:text-fg"
        />
      </Reveal>
      <Reveal delay={0.14} className="mt-10 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
        {d.socials.map((s) => (
          <a
            key={s.name}
            href={s.url}
            target={s.url.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
            className="group flex items-center justify-between bg-elev px-4 py-3.5 transition-colors hover:bg-soft"
          >
            <span>
              <span className="block text-[14.5px] text-fg">{s.name}</span>
              <span className="block max-w-[11rem] truncate font-mono text-[11px] text-subtle">{s.handle}</span>
            </span>
            <ArrowUpRight size={14} className="text-subtle transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" />
          </a>
        ))}
      </Reveal>
    </Section>
  );
}
