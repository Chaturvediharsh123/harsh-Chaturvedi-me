"use client";

import { Command, Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { openCommandMenu } from "@/components/ui/CommandMenu";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { cn } from "@/lib/utils";

export default function TopBar() {
  const [scrolled, setScrolled] = useState(false);
  const [mac, setMac] = useState(true);

  useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 -mx-5 px-5 transition-all duration-300 sm:-mx-8 sm:px-8 lg:hidden",
        scrolled ? "border-b border-line bg-bg/75 backdrop-blur-md" : "border-b border-transparent",
      )}
    >
      <div className="flex h-14 items-center justify-between">
        <a href="#top" className="group flex items-center gap-2.5" aria-label="Back to top">
          <span className="flex h-7 w-7 items-center justify-center rounded-md border border-line-strong font-mono text-[11px] font-semibold text-fg transition-colors group-hover:border-accent group-hover:text-accent-text">
            hc
          </span>
          <span className="font-mono text-xs text-muted transition-colors group-hover:text-fg">harsh.chaturvedi</span>
        </a>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openCommandMenu}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 font-mono text-[11px] text-muted transition-colors hover:border-line-strong hover:text-fg"
            aria-label="Open command menu"
          >
            <Menu size={14} className="sm:hidden" />
            <span className="hidden items-center gap-1.5 sm:flex">
              {mac ? <Command size={12} /> : <span>Ctrl</span>}
              <span>K</span>
            </span>
          </button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
