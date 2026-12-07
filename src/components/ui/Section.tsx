import type { ReactNode } from "react";
import Reveal from "./Reveal";
import Rule from "./Rule";

type Props = {
  id: string;
  index: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
};

/** A section of the column: dotted rule on top, small mono index, bold title. */
export default function Section({ id, index, title, aside, children }: Props) {
  return (
    <section id={id} className="relative scroll-mt-16 px-5 py-14 sm:px-8 md:py-16">
      <Rule />
      <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <h2 className="flex items-baseline gap-3 whitespace-nowrap">
          <span className="font-mono text-[11px] text-subtle">{index}</span>
          <span className="text-[1.65rem] leading-none font-bold tracking-[-0.03em] text-fg md:text-[1.9rem]">{title}</span>
        </h2>
        {aside ? <div className="pb-0.5 font-mono text-[11px] text-muted">{aside}</div> : null}
      </Reveal>
      {children}
    </section>
  );
}
