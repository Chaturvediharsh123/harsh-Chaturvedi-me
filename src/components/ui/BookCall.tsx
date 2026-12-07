"use client";

import { ArrowUpRight, CalendarDays } from "lucide-react";
import { useEffect } from "react";
import { portfolioData as d } from "@/data/portfolio";
import { currentTheme } from "@/lib/theme";

const NS = "intro";

type CalFn = ((...args: unknown[]) => void) & { loaded?: boolean; ns?: Record<string, (...args: unknown[]) => void>; q?: unknown[] };
type CalWindow = Window & { Cal?: CalFn };

/** Cal.com's official embed loader, set up once and lazily. */
function loadCal() {
  const win = window as CalWindow;
  if (win.Cal?.ns?.[NS]) return;
  /* eslint-disable */
  (function (C: any, A: string, L: string) {
    const p = function (a: any, ar: any) {
      a.q.push(ar);
    };
    const doc = C.document;
    C.Cal =
      C.Cal ||
      function () {
        const cal = C.Cal;
        const ar = arguments;
        if (!cal.loaded) {
          cal.ns = {};
          cal.q = cal.q || [];
          doc.head.appendChild(doc.createElement("script")).src = A;
          cal.loaded = true;
        }
        if (ar[0] === L) {
          const api: any = function () {
            p(api, arguments);
          };
          const namespace = ar[1];
          api.q = api.q || [];
          if (typeof namespace === "string") {
            cal.ns[namespace] = cal.ns[namespace] || api;
            p(cal.ns[namespace], ar);
            p(cal, ["initNamespace", namespace]);
          } else p(cal, ar);
          return;
        }
        p(cal, ar);
      };
  })(window, "https://app.cal.com/embed/embed.js", "init");
  /* eslint-enable */
  win.Cal!("init", NS, { origin: "https://cal.com" });
  win.Cal!.ns![NS]("ui", { hideEventTypeDetails: false, layout: "month_view", styles: { branding: { brandColor: "#c6f36b" } } });
}

export function openBooking() {
  if (!d.calLink) {
    window.location.href = `mailto:${d.email}?subject=${encodeURIComponent("Intro call")}`;
    return;
  }
  try {
    loadCal();
    const cal = (window as CalWindow).Cal!;
    cal.ns![NS]("modal", { calLink: d.calLink, config: { layout: "month_view", theme: currentTheme() } });
  } catch {
    window.open(`https://cal.com/${d.calLink}`, "_blank", "noopener");
  }
}

type Props = { className?: string; label?: string };

/** "Book a call" button: opens a Cal.com scheduling popup (Cal sends both sides the invite and video link). */
export default function BookCall({ className, label = "Book a call" }: Props) {
  // Warm up the embed after the page is idle so the popup opens instantly.
  useEffect(() => {
    if (!d.calLink) return;
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    const id = idle ? idle(loadCal) : window.setTimeout(loadCal, 2500);
    return () => {
      if (!idle) clearTimeout(id);
    };
  }, []);

  return (
    <button type="button" onClick={openBooking} className={className}>
      <CalendarDays size={14} />
      {label}
      <ArrowUpRight size={13} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </button>
  );
}
