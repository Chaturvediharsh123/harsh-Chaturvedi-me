"use client";

import { useEffect, useRef } from "react";

type Vec = { x: number; y: number };
type Fly = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  heading: number;
  speed: number;
  size: number;
  phase: number;
  rate: number;
  depth: number; // 0 = far and dim, 1 = near and bright
};

const REACH = 170;

/**
 * Full-page background: fireflies drifting through the dark. They wander and blink,
 * drift toward the cursor (and the hand) out of curiosity, brighten when close, and
 * scatter when you click or tap. Works on touch screens too; static for reduced motion.
 */
export default function FireflyField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let light = false;
    let tint = "198,243,107";
    let flies: Fly[] = [];
    let sprite: HTMLCanvasElement | null = null;
    const pointer: Vec & { on: boolean } = { x: -999, y: -999, on: false };
    let raf = 0;
    let last = performance.now();

    const rgb = (hex: string) => {
      const n = parseInt(hex.trim().replace("#", ""), 16);
      return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
    };

    // One soft glow, drawn once and stamped for every firefly.
    const makeSprite = () => {
      const s = document.createElement("canvas");
      s.width = s.height = 64;
      const g = s.getContext("2d");
      if (!g) return null;
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      if (light) {
        grad.addColorStop(0, `rgba(${tint},0.9)`);
        grad.addColorStop(0.12, `rgba(${tint},0.55)`);
        grad.addColorStop(0.4, `rgba(${tint},0.1)`);
        grad.addColorStop(1, `rgba(${tint},0)`);
      } else {
        grad.addColorStop(0, "rgba(255,255,235,1)");
        grad.addColorStop(0.08, `rgba(${tint},0.95)`);
        grad.addColorStop(0.3, `rgba(${tint},0.22)`);
        grad.addColorStop(1, `rgba(${tint},0)`);
      }
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      return s;
    };

    const readTheme = () => {
      light = document.documentElement.dataset.theme === "light";
      const s = getComputedStyle(document.documentElement);
      tint = rgb((light ? s.getPropertyValue("--accent-text") : s.getPropertyValue("--accent")) || "#c6f36b");
      sprite = makeSprite();
    };

    const spawn = (): Fly => {
      const depth = Math.random();
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: 0,
        vy: 0,
        heading: Math.random() * Math.PI * 2,
        speed: 0.12 + depth * 0.28,
        size: 5 + depth * 9,
        phase: Math.random() * Math.PI * 2,
        rate: 0.6 + Math.random() * 1.2,
        depth,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const prevW = w;
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const want = Math.round(Math.max(16, Math.min(56, (w * h) / 26000)));
      // Mobile address bars resize the viewport while scrolling: keep the swarm, just top it up.
      if (!prevW) flies = Array.from({ length: want }, spawn);
      else if (flies.length < want) flies.push(...Array.from({ length: want - flies.length }, spawn));
      else flies.length = want;
    };

    const draw = (now: number, dt: number) => {
      ctx.clearRect(0, 0, w, h);
      if (!sprite) return;
      const critter = (window as unknown as { __critter?: Vec | null }).__critter;
      const lures: Vec[] = [];
      if (pointer.on) lures.push(pointer);
      if (critter) lures.push(critter);
      const t = now / 1000;
      const k = dt * 60;

      ctx.globalCompositeOperation = light ? "source-over" : "lighter";
      for (const f of flies) {
        // closeness to the nearest lure, 0..1
        let near = 0;
        let lx = 0;
        let ly = 0;
        for (const l of lures) {
          const d = Math.hypot(l.x - f.x, l.y - f.y);
          if (d < REACH && 1 - d / REACH > near) {
            near = 1 - d / REACH;
            lx = l.x;
            ly = l.y;
          }
        }

        if (!reduce) {
          f.heading += (Math.sin(t * 0.7 + f.phase * 3) * 0.04 + (Math.random() - 0.5) * 0.08) * k;
          let ax = Math.cos(f.heading) * f.speed;
          let ay = Math.sin(f.heading) * f.speed - 0.03; // a slight upward drift
          if (near > 0) {
            // curious: drift in, but hover at a little distance instead of piling onto it
            const dx = lx - f.x;
            const dy = ly - f.y;
            const d = Math.hypot(dx, dy) || 1;
            const pull = d > 46 ? 0.5 : -0.6;
            ax += (dx / d) * pull * near;
            ay += (dy / d) * pull * near;
          }
          f.vx += (ax - f.vx) * 0.05 * k;
          f.vy += (ay - f.vy) * 0.05 * k;
          f.x += f.vx * k;
          f.y += f.vy * k;
          const m = 30;
          if (f.x < -m) f.x = w + m;
          if (f.x > w + m) f.x = -m;
          if (f.y < -m) f.y = h + m;
          if (f.y > h + m) f.y = -m;
        }

        // blink: mostly dim, with a slow glow-up now and then
        const b = Math.pow(Math.max(0, Math.sin(t * f.rate + f.phase)), 3);
        const base = light ? 0.12 + f.depth * 0.18 : 0.1 + f.depth * 0.2;
        const alpha = Math.min(1, base + b * (light ? 0.45 : 0.7) * (0.4 + f.depth * 0.6) + near * 0.5);
        const size = f.size * (0.85 + b * 0.35 + near * 0.4);
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, f.x - size, f.y - size, size * 2, size * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!document.hidden) draw(now, dt);
      raf = requestAnimationFrame(loop);
    };

    readTheme();
    resize();
    if (reduce) draw(performance.now(), 0);
    else raf = requestAnimationFrame(loop);

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.on = true;
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") pointer.on = false; // a lifted finger isn't a lure
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) pointer.on = false;
    };
    // Click or tap: everything nearby scatters.
    const onDown = (e: PointerEvent) => {
      onMove(e);
      if (reduce) return;
      for (const f of flies) {
        const dx = f.x - e.clientX;
        const dy = f.y - e.clientY;
        const d = Math.hypot(dx, dy);
        if (d < 200 && d > 0) {
          const push = (1 - d / 200) * 5;
          f.vx += (dx / d) * push;
          f.vy += (dy / d) * push;
          f.heading = Math.atan2(dy, dx);
        }
      }
    };
    const onResize = () => {
      resize();
      if (reduce) draw(performance.now(), 0);
    };
    const onTheme = () => {
      readTheme();
      if (reduce) draw(performance.now(), 0);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    document.addEventListener("mouseout", onOut);
    window.addEventListener("resize", onResize);
    window.addEventListener("themechange", onTheme);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.removeEventListener("mouseout", onOut);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("themechange", onTheme);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0" />;
}
