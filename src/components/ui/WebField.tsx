"use client";

import { useEffect, useRef } from "react";

type Vec = { x: number; y: number };

/**
 * Full-page background: a faint field of points that brighten around the cursor and the
 * crawling hand, like dust catching the light.
 */
export default function WebField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const GAP = 30;
    const RADIUS = 170;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let fg = "236,235,230";
    let accent = "198,243,107";
    const mouse: Vec & { on: boolean } = { x: -999, y: -999, on: false };
    const glow = { m: 0 }; // fades the web in and out with the pointer
    let raf = 0;

    const rgb = (hex: string) => {
      const m = hex.trim().replace("#", "");
      const n = parseInt(m, 16);
      return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
    };
    const readColors = () => {
      const s = getComputedStyle(document.documentElement);
      fg = rgb(s.getPropertyValue("--fg") || "#ecebe6");
      accent = rgb(s.getPropertyValue("--accent") || "#c6f36b");
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // Influence of the light sources (cursor, hand) at a point, 0..1.
    const influence = (x: number, y: number, sources: Vec[]) => {
      let v = 0;
      for (const s of sources) {
        const d = Math.hypot(x - s.x, y - s.y);
        if (d < RADIUS) v = Math.max(v, 1 - d / RADIUS);
      }
      return v;
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const critter = (window as unknown as { __critter?: Vec | null }).__critter;
      const sources: Vec[] = [];
      if (mouse.on) sources.push(mouse);
      if (critter) sources.push(critter);
      glow.m += ((mouse.on ? 1 : 0) - glow.m) * 0.06;

      const cols = Math.ceil(w / GAP) + 1;
      const rows = Math.ceil(h / GAP) + 1;
      
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          // Slight hand-drawn wobble so the grid never looks mechanical.
          const x = i * GAP + Math.sin(j * 1.7 + i * 0.3) * 3;
          const y = j * GAP + Math.cos(i * 1.3 + j * 0.4) * 3;
          const k = sources.length ? influence(x, y, sources) : 0;

          const a = 0.07 + k * 0.45;
          ctx.fillStyle = k > 0.82 ? `rgba(${accent},${(0.5 + k * 0.4).toFixed(3)})` : `rgba(${fg},${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, 0.8 + k * 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const loop = () => {
      draw();
      raf = requestAnimationFrame(loop);
    };

    readColors();
    resize();
    if (fine && !reduce) raf = requestAnimationFrame(loop);
    else draw();

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.on = true;
      if (reduce) draw();
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) mouse.on = false;
    };
    const onResize = () => {
      resize();
      if (!fine || reduce) draw();
    };
    const onTheme = () => {
      readColors();
      if (!fine || reduce) draw();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseout", onOut);
    window.addEventListener("resize", onResize);
    window.addEventListener("themechange", onTheme);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseout", onOut);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("themechange", onTheme);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0" />;
}
