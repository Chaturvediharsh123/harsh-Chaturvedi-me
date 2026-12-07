"use client";

import Image from "next/image";
import { Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { openCommandMenu } from "@/components/ui/CommandMenu";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { portfolioData as d } from "@/data/portfolio";
import { cn } from "@/lib/utils";

/** Slides in once the header has scrolled away, so the menu and theme switch stay in reach. */
export default function TopBar() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const on = () => setShown(window.scrollY > 520);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <div
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] xl:hidden",
        shown ? "translate-y-0" : "-translate-y-full",
      )}
      aria-hidden={!shown}
    >
      <div className="mx-auto flex h-14 max-w-[760px] items-center justify-between px-5 sm:px-8">
        <a href="#top" tabIndex={shown ? 0 : -1} className="group flex items-center gap-2.5" aria-label="Back to top">
          <span className="relative h-8 w-8 overflow-hidden rounded-lg border border-line-strong transition-colors group-hover:border-subtle">
            <Image src="/avatar.jpg" alt="" fill sizes="32px" className="object-cover" />
          </span>
          <span className="text-[14px] font-semibold tracking-tight text-fg">{d.name}</span>
        </a>
        <div className="flex items-center gap-2">
          <button
            type="button"
            tabIndex={shown ? 0 : -1}
            onClick={openCommandMenu}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-line-strong bg-elev text-muted transition-colors hover:text-fg"
            aria-label="Open command menu"
          >
            <Menu size={14} />
          </button>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}
