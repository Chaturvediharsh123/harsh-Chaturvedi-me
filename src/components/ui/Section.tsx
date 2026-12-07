import type { ReactNode } from "react";
import Reveal from "./Reveal";

type Props = {
  id: string;
  index: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
};

/** Editorial section: small mono index, large serif italic title, hairline rule. */
export default function Section({ id, index, title, aside, children }: Props) {
  return (
    <section id={id} className="relative scroll-mt-20 py-14 md:py-20">
      <Reveal className="mb-9 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b border-line pb-4">
        <h2 className="flex items-baseline gap-3 whitespace-nowrap">
          <span className="font-mono text-[11px] text-subtle">§{index}</span>
          <span className="font-serif text-[2.3rem] italic md:text-[2.6rem] leading-none tracking-[-0.01em] text-fg">{title}</span>
        </h2>
        {aside ? <div className="pb-0.5 font-mono text-[11px] text-muted">{aside}</div> : null}
      </Reveal>
      {children}
    </section>
  );
}
