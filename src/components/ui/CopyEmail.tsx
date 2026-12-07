"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function CopyEmail({ email, className }: { email: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };
  return (
    <button type="button" onClick={copy} className={className} aria-live="polite">
      <span className="relative inline-flex h-4 w-4 items-center justify-center">
        <Copy size={15} className={cn("absolute transition-all duration-300", copied ? "scale-50 opacity-0" : "scale-100 opacity-100")} />
        <Check size={15} className={cn("absolute text-accent-text transition-all duration-300", copied ? "scale-100 opacity-100" : "scale-50 opacity-0")} />
      </span>
      {copied ? "Copied" : "Copy email"}
    </button>
  );
}
