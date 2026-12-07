"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Command, FileText, Github, Linkedin, Mail } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import BookCall from "@/components/ui/BookCall";
import { openCommandMenu } from "@/components/ui/CommandMenu";
import LocalTime from "@/components/ui/LocalTime";
import Magnetic from "@/components/ui/Magnetic";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { portfolioData as d } from "@/data/portfolio";
import { sections } from "@/data/sections";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

/** Each word rises out of a mask. */
function NameReveal({ text }: { text: string }) {
  const reduce = useReducedMotion();
  return (
    <span aria-label={text} className="block">
      {text.split(" ").map((word, i) => (
        <span key={word} className="block overflow-hidden pb-[0.08em]" aria-hidden>
          <motion.span
            className="block"
            initial={reduce ? false : { y: "105%" }}
            animate={{ y: "0%" }}
            transition={{ duration: 0.9, ease, delay: 0.1 + i * 0.12 }}
          >
            {i === 1 ? <em className="italic">{word}</em> : word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

function useActiveSection() {
  const [active, setActive] = useState("about");
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const obs = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
  return active;
}

export default function Sidebar() {
  const active = useActiveSection();
  const [mac, setMac] = useState(true);
  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)), []);

  const fade = (delay: number) => ({
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, ease, delay },
  });

  return (
    <aside className="pt-10 pb-4 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between lg:py-14">
      <div>
        <motion.div {...fade(0)} className="flex items-center gap-3">
          <div className="group relative h-12 w-12 overflow-hidden rounded-full border border-line-strong bg-soft">
            <Image src="/profile.jpeg" alt={d.name} fill sizes="48px" priority className="object-cover grayscale transition duration-700 group-hover:grayscale-0" />
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-line px-2.5 py-1 font-mono text-[10.5px] text-muted">
            <span className="relative flex h-1.5 w-1.5">
              <span className="status-ping absolute inline-flex h-full w-full rounded-full bg-accent" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
            {d.status}
          </span>
        </motion.div>

        <h1 className="mt-7 font-serif text-[3.4rem] leading-[0.92] tracking-[-0.02em] text-fg sm:text-[4rem] lg:text-[4.3rem]">
          <NameReveal text={d.name} />
        </h1>

        <motion.p {...fade(0.35)} className="mt-5 max-w-[22rem] text-[15px] leading-relaxed text-muted">
          AI engineer in {d.location}. I build retrieval systems, agents and computer vision, and contribute to{" "}
          <span className="text-fg">C++ open source</span>.
        </motion.p>

        <motion.nav {...fade(0.45)} aria-label="Sections" className="mt-12 hidden lg:block">
          <ul className="space-y-0.5">
            {sections.map((s, i) => {
              const on = active === s.id;
              return (
                <li key={s.id}>
                  <a href={`#${s.id}`} className={cn("group flex items-center gap-4 py-1.5 text-[13px] transition-colors", on ? "text-fg" : "text-subtle hover:text-muted")}>
                    <span className="w-5 font-mono text-[10.5px]">{String(i).padStart(2, "0")}</span>
                    <span className="relative h-px w-6">
                      <span className="absolute inset-y-0 left-0 w-3 bg-line-strong transition-all duration-300 group-hover:w-5" />
                      {on && <motion.span layoutId="nav-line" className="absolute inset-y-0 left-0 w-6 bg-accent" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                    </span>
                    <span className={cn("transition-transform duration-300", on && "translate-x-1")}>{s.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </motion.nav>

        <motion.div {...fade(0.5)} className="mt-8 flex flex-wrap items-center gap-2 lg:mt-10">
          <Magnetic>
            <BookCall className="group inline-flex h-10 items-center gap-2 rounded-full bg-fg px-4 text-[13.5px] font-medium text-bg transition-opacity hover:opacity-90" />
          </Magnetic>
          <a
            href={`mailto:${d.email}`}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-[13.5px] text-muted transition-colors hover:border-subtle hover:text-fg"
          >
            <Mail size={14} /> Email
          </a>
          <a
            href={d.resume}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-[13.5px] text-muted transition-colors hover:border-subtle hover:text-fg"
          >
            <FileText size={14} /> Résumé
          </a>
        </motion.div>
      </div>

      <motion.div {...fade(0.6)} className="mt-8 hidden items-center justify-between gap-3 lg:flex">
        <div className="flex items-center gap-1">
          {[
            { label: "GitHub", href: d.github, icon: Github },
            { label: "LinkedIn", href: d.linkedin, icon: Linkedin },
          ].map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={label}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-subtle transition-colors hover:bg-soft hover:text-fg"
            >
              <Icon size={15} />
            </a>
          ))}
          <span className="ml-2 font-mono text-[11px] text-subtle tabular-nums">
            <LocalTime timeZone={d.timezone} /> IST
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openCommandMenu}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 font-mono text-[11px] text-muted transition-colors hover:border-line-strong hover:text-fg"
            aria-label="Open command menu"
          >
            {mac ? <Command size={12} /> : <span>Ctrl</span>}
            <span>K</span>
          </button>
          <ThemeToggle />
        </div>
      </motion.div>
    </aside>
  );
}
