"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { sections } from "@/data/sections";
import { cn } from "@/lib/utils";

function useActiveSection() {
  const [active, setActive] = useState("");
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

/** "Index" of sections, pinned to the right of the column on wide screens. */
export default function IndexNav() {
  const active = useActiveSection();
  return (
    <motion.nav
      aria-label="Sections"
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-[300px] left-[calc(50%+380px+40px)] z-20 hidden xl:block"
    >
      <p className="mb-4 font-mono text-[11px] tracking-[0.3em] text-subtle">INDEX</p>
      <ul className="space-y-1">
        {sections.map((s) => {
          const on = active === s.id;
          return (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className={cn("group relative flex items-center py-1.5 pl-5 text-[13.5px] tracking-wide transition-colors", on ? "text-fg" : "text-subtle hover:text-muted")}
              >
                {on && (
                  <motion.span
                    layoutId="index-line"
                    className="absolute top-1/2 left-0 h-px w-3 bg-fg"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className={cn("transition-transform duration-300", on ? "translate-x-1 font-medium" : "group-hover:translate-x-0.5")}>{s.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
}
