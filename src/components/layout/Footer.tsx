import { portfolioData } from "@/data/portfolio";

export default function Footer() {
  return (
    <footer className="mt-6 pb-12">
      <div className="mb-6 h-px bg-line" aria-hidden />
      <div className="flex flex-col gap-2 font-mono text-[11px] text-subtle sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} {portfolioData.name}</span>
        <span>
          press <kbd className="rounded border border-line px-1 py-px text-muted">⌘K</kbd> to navigate · the hand is harmless, mostly
        </span>
      </div>
    </footer>
  );
}
