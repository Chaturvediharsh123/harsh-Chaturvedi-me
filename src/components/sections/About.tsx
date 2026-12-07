import CountUp from "@/components/ui/CountUp";
import Rule from "@/components/ui/Rule";
import Reveal from "@/components/ui/Reveal";
import { portfolioData as d } from "@/data/portfolio";

type Upstream = { merged: number; mergedIn: string[]; open: number; openIn: string[] };
type Props = { contributions: number | null; activeDays: number | null; upstream: Upstream; topStars: number | null };

const repoLink = (full: string) => (
  <a
    key={full}
    href={`https://github.com/${full}`}
    target="_blank"
    rel="noreferrer"
    className="text-fg underline decoration-line-strong decoration-1 underline-offset-[5px] transition-colors hover:decoration-accent"
  >
    {full}
  </a>
);

const joinNodes = (nodes: React.ReactNode[]) =>
  nodes.flatMap((n, i) => (i === 0 ? [n] : i === nodes.length - 1 ? [" and ", n] : [", ", n]));

export default function About({ contributions, activeDays, upstream, topStars }: Props) {
  const stats = [
    { value: upstream.merged, label: "PRs merged upstream" },
    topStars ? { value: Math.round(topStars / 1000), suffix: "k★", label: "stars on a repo I've merged into" } : null,
    contributions ? { value: contributions, label: "contributions this year" } : null,
    activeDays ? { value: activeDays, label: "days with commits" } : null,
  ].filter(Boolean) as { value: number; suffix?: string; label: string }[];

  return (
    <section id="about" className="relative scroll-mt-16 px-5 pt-12 pb-12 sm:px-8 md:pt-14">
      <Rule />
      <Reveal>
        <p className="font-serif text-[1.7rem] leading-[1.22] tracking-[-0.01em] text-fg sm:text-[1.95rem]">
          {d.intro.split(":")[0]}: <em className="text-muted">{d.intro.split(":")[1]?.trim()}</em>
        </p>
      </Reveal>

      <Reveal delay={0.08} className="mt-8 space-y-3 text-[16.5px] leading-[1.8] text-muted">
        <p>
          In open source I&apos;ve landed{" "}
          <strong className="font-medium text-fg">
            {upstream.merged} pull request{upstream.merged === 1 ? "" : "s"}
          </strong>{" "}
          in {joinNodes(upstream.mergedIn.map(repoLink))}
          {upstream.open > 0 ? (
            <>
              , with <strong className="font-medium text-fg">{upstream.open} more in review</strong> at {joinNodes(upstream.openIn.map(repoLink))}
            </>
          ) : null}
          .
        </p>
        <p>
          Right now I&apos;m an <strong className="font-medium text-fg">AI/ML Engineer Intern at Foundry &amp; Loop</strong> and working with{" "}
          <strong className="font-medium text-fg">Zoolarity Labs</strong>. Before that I was an AI Engineering Intern at HabileLabs, shipping a RAG
          assistant over company HR documents. I study Artificial Intelligence at BIT Mesra.
        </p>
      </Reveal>

      {stats.length > 0 && (
        <Reveal delay={0.14} className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-bg px-4 py-5">
              <CountUp value={s.value} suffix={s.suffix} className="block font-serif text-[2.4rem] leading-none text-fg tabular-nums" />
              <span className="mt-2 block font-mono text-[10.5px] leading-snug text-subtle">{s.label}</span>
            </div>
          ))}
        </Reveal>
      )}
    </section>
  );
}
