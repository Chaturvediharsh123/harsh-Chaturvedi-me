"use client";

import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { currentTheme, toggleTheme, type Theme } from "@/lib/theme";

/** Light / dark switch: a knob slides between the sun and the moon. */
export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    setTheme(currentTheme());
    const on = (e: Event) => setTheme((e as CustomEvent<Theme>).detail);
    window.addEventListener("themechange", on);
    return () => window.removeEventListener("themechange", on);
  }, []);

  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      aria-label={`Switch to ${dark ? "light" : "dark"} theme`}
      title={`Switch to ${dark ? "light" : "dark"} theme`}
      className="relative flex h-8 items-center rounded-full border border-line-strong bg-elev p-[3px] transition-colors hover:border-subtle"
    >
      <motion.span
        aria-hidden
        className="absolute top-[3px] left-[3px] h-[24px] w-[24px] rounded-full bg-fg"
        animate={{ x: dark ? 24 : 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
      />
      <span className={`relative z-10 flex h-[24px] w-[24px] items-center justify-center transition-colors duration-300 ${dark ? "text-subtle" : "text-bg"}`}>
        <Sun size={13} />
      </span>
      <span className={`relative z-10 flex h-[24px] w-[24px] items-center justify-center transition-colors duration-300 ${dark ? "text-bg" : "text-subtle"}`}>
        <Moon size={13} />
      </span>
    </button>
  );
}
