"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  Hand,
  CornerDownLeft,
  Github,
  Linkedin,
  Mail,
  Moon,
  Search,
} from "lucide-react";
import { type ComponentType, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { openBooking } from "@/components/ui/BookCall";
import { sections } from "@/data/sections";
import { portfolioData } from "@/data/portfolio";
import { toggleTheme } from "@/lib/theme";
import XIcon from "@/components/ui/XIcon";
import { cn } from "@/lib/utils";

type Item = { id: string; group: string; label: string; hint?: string; icon: ComponentType<{ size?: number | string; className?: string }>; run: () => void };

export function openCommandMenu() {
  window.dispatchEvent(new Event("open-cmdk"));
}

export default function CommandMenu() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1600);
  };

  const items = useMemo<Item[]>(
    () => [
      ...sections.map((s) => ({
        id: `go-${s.id}`,
        group: "Go to",
        label: s.label,
        icon: ArrowRight,
        run: () => document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth" }),
      })),
      { id: "book", group: "Actions", label: "Book a call", hint: "Cal.com", icon: CalendarDays, run: () => openBooking() },
      {
        id: "copy-email",
        group: "Actions",
        label: "Copy email address",
        hint: portfolioData.email,
        icon: Mail,
        run: () => navigator.clipboard?.writeText(portfolioData.email).then(() => flash("Email copied")),
      },
      { id: "theme", group: "Actions", label: "Toggle theme", icon: Moon, run: () => toggleTheme() },
      {
        id: "hand",
        group: "Actions",
        label: "Show or hide the hand",
        icon: Hand,
        run: () => window.dispatchEvent(new Event("hand-toggle")),
      },
      { id: "github", group: "Links", label: "GitHub", icon: Github, run: () => window.open(portfolioData.github, "_blank") },
      { id: "linkedin", group: "Links", label: "LinkedIn", icon: Linkedin, run: () => window.open(portfolioData.linkedin, "_blank") },
      { id: "twitter", group: "Links", label: "X (Twitter)", icon: XIcon, run: () => window.open(portfolioData.twitter, "_blank") },
    ],
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((i) => `${i.label} ${i.group} ${i.hint ?? ""}`.toLowerCase().includes(q)) : items;
  }, [items, query]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
  }, []);

  const run = useCallback(
    (item: Item) => {
      close();
      // Let the dialog close before scrolling or opening tabs.
      setTimeout(item.run, 60);
    },
    [close],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "Escape") {
        close();
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-cmdk", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-cmdk", onOpen);
    };
  }, [close]);

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  useEffect(() => setActive(0), [query]);

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(filtered.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter" && filtered[active]) {
      e.preventDefault();
      run(filtered[active]);
    }
  };

  let lastGroup = "";

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[70] flex items-start justify-center bg-black/50 px-4 pt-[14vh] backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onMouseDown={(e) => e.target === e.currentTarget && close()}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Command menu"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-lg overflow-hidden rounded-xl border border-line-strong bg-elev shadow-2xl shadow-black/40"
              onKeyDown={onListKey}
            >
              <div className="flex items-center gap-3 border-b border-line px-4">
                <Search size={16} className="text-subtle" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Type a command or search…"
                  className="h-12 w-full bg-transparent text-sm text-fg outline-none placeholder:text-subtle focus-visible:outline-none"
                  aria-label="Search commands"
                />
                <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-subtle">ESC</kbd>
              </div>
              <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox">
                {filtered.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted">Nothing found.</li>}
                {filtered.map((item, i) => {
                  const header = item.group !== lastGroup ? item.group : null;
                  lastGroup = item.group;
                  const Icon = item.icon;
                  return (
                    <li key={item.id}>
                      {header && <p className="px-3 pt-3 pb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">{header}</p>}
                      <button
                        type="button"
                        role="option"
                        aria-selected={i === active}
                        onMouseMove={() => setActive(i)}
                        onClick={() => run(item)}
                        className={cn(
                          "relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
                          i === active ? "text-fg" : "text-muted",
                        )}
                      >
                        {i === active && (
                          <motion.span layoutId="cmdk-active" className="absolute inset-0 rounded-lg bg-soft" transition={{ duration: 0.18 }} />
                        )}
                        <Icon size={15} className="relative" />
                        <span className="relative flex-1">{item.label}</span>
                        {item.hint && <span className="relative hidden font-mono text-[11px] text-subtle sm:inline">{item.hint}</span>}
                        {i === active && <CornerDownLeft size={13} className="relative text-subtle" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full border border-line-strong bg-elev px-4 py-2 font-mono text-xs text-fg shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
