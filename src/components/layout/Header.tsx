"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Command, FileText, Github, Linkedin, Mail, Menu } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import BookCall from "@/components/ui/BookCall";
import { openCommandMenu } from "@/components/ui/CommandMenu";
import Magnetic from "@/components/ui/Magnetic";
import ScrambleText from "@/components/ui/ScrambleText";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { portfolioData as d } from "@/data/portfolio";

const ease = [0.22, 1, 0.36, 1] as const;

export default function Header() {
  const reduce = useReducedMotion();
  const [mac, setMac] = useState(true);
  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)), []);

  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 12, filter: "blur(6px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 0.8, ease, delay },
  });

  return (
    <header id="top" className="relative px-5 pt-6 pb-12 sm:px-8 sm:pt-7">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-4 sm:gap-5">
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.85, rotate: -4 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.9, ease }}
            className="group relative h-[76px] w-[76px] shrink-0 rounded-xl border border-line-strong bg-elev p-1 sm:h-[100px] sm:w-[100px]"
          >
            <div className="relative h-full w-full overflow-hidden rounded-[9px]">
              <Image
                src="/avatar.jpg"
                alt={d.name}
                fill
                sizes="100px"
                priority
                className="object-cover transition duration-700 group-hover:scale-110"
              />
            </div>
            <span className="absolute -right-1 -bottom-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-bg">
              <span className="status-ping absolute h-2 w-2 rounded-full bg-accent" />
              <span className="relative h-2 w-2 rounded-full bg-accent" />
            </span>
          </motion.div>
          <div className="min-w-0">
            <h1 className="text-[1.7rem] leading-[1.05] font-bold tracking-[-0.03em] text-fg sm:text-[2.3rem]">
              <ScrambleText text={d.name} duration={1100} />
            </h1>
            <motion.p {...fade(0.2)} className="mt-1.5 font-mono text-[11.5px] text-muted sm:text-[12.5px]">
              AI engineer · {d.location}
            </motion.p>
            <motion.p {...fade(0.3)} className="mt-2 hidden font-mono text-[11px] text-subtle sm:block">
              {d.status}
            </motion.p>
          </div>
        </div>

        <motion.div {...fade(0.25)} className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={openCommandMenu}
            className="flex h-8 items-center gap-1.5 rounded-full border border-line-strong bg-elev px-2.5 font-mono text-[11px] text-muted transition-colors hover:border-subtle hover:text-fg"
            aria-label="Open command menu"
          >
            <Menu size={14} className="sm:hidden" />
            <span className="hidden items-center gap-1 sm:flex">
              {mac ? <Command size={11} /> : <span>Ctrl</span>}
              <span>K</span>
            </span>
          </button>
          <ThemeToggle />
        </motion.div>
      </div>

      <motion.p {...fade(0.35)} className="mt-8 max-w-[38rem] text-[16px] leading-[1.75] text-muted sm:text-[17px]">
        AI engineer from India. I like taking an idea from a notebook to <span className="text-fg">something people can actually use</span>,
        and I spend my spare time in <span className="text-fg">C++ open source</span>.
      </motion.p>

      <motion.div {...fade(0.45)} className="mt-7 flex flex-wrap items-center gap-2.5">
        <Magnetic>
          <BookCall
            label="Book an intro call"
            className="group inline-flex h-10 items-center gap-2 rounded-lg bg-fg px-4 text-[13.5px] font-medium text-bg transition-opacity hover:opacity-90"
          />
        </Magnetic>
        <a
          href={`mailto:${d.email}`}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-line-strong bg-elev px-4 text-[13.5px] text-muted transition-colors hover:border-subtle hover:text-fg"
        >
          <Mail size={14} /> Send an email
        </a>
        <a
          href={d.resume}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-line-strong bg-elev px-4 text-[13.5px] text-muted transition-colors hover:border-subtle hover:text-fg"
        >
          <FileText size={14} /> Résumé
        </a>
      </motion.div>

      <motion.div {...fade(0.55)} className="mt-8">
        <p className="text-[14px] text-subtle">
          Find me <span className="font-medium text-fg">online</span>
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            { label: "GitHub", href: d.github, icon: Github },
            { label: "LinkedIn", href: d.linkedin, icon: Linkedin },
          ].map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-elev px-3 text-[13px] text-muted transition-all hover:-translate-y-0.5 hover:border-line-strong hover:text-fg"
            >
              <Icon size={14} className="transition-transform group-hover:-rotate-6" /> {label}
            </a>
          ))}
        </div>
      </motion.div>
    </header>
  );
}
