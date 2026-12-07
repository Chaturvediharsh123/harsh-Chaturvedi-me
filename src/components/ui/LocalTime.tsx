"use client";

import { useEffect, useState } from "react";

/** Live clock in the given IANA time zone. Renders nothing until mounted to avoid hydration drift. */
export default function LocalTime({ timeZone, seconds = false, className }: { timeZone: string; seconds?: boolean; className?: string }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const text = now
    ? new Intl.DateTimeFormat("en-GB", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        ...(seconds ? { second: "2-digit" } : {}),
        hour12: false,
      }).format(now)
    : seconds
      ? "--:--:--"
      : "--:--";

  return (
    <span className={className} suppressHydrationWarning>
      {text}
    </span>
  );
}
