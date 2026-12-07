"use client";

import { useEffect, useRef } from "react";

type Ribbon = { color: string; y: number; amp: number; len: number; speed: number; k: number; phase: number; alpha: number };
type Meteor = { x: number; y: number; vx: number; vy: number; born: number; life: number };

const LOW = 9; // the aurora is drawn small and scaled up, which blurs it for free

/**
 * Full-page background: slow aurora curtains that ripple across the top of the night,
 * drift as you scroll, lean toward the pointer, and shooting stars now and then
 * (click or tap anywhere to send one). Pauses in background tabs; still for reduced motion.
 */
export default function AuroraSky() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const low = document.createElement("canvas");
    const lctx = low.getContext("2d");
    if (!ctx || !lctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let lw = 0;
    let lh = 0;
    let light = false;
    let ribbons: Ribbon[] = [];
    let sprites: HTMLCanvasElement[] = [];
    let meteors: Meteor[] = [];
    let nextMeteor = performance.now() + 2500;
    let raf = 0;
    const pointer = { x: 0.5, on: false, lean: 0 };
    let scroll = 0;
    let scrollEase = 0;

    const rgb = (hex: string) => {
      const n = parseInt(hex.trim().replace("#", ""), 16);
      return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
    };

    // A 1px-wide vertical strip: bright edge on top, fading down, like a curtain of light.
    const strip = (color: string) => {
      const s = document.createElement("canvas");
      s.width = 1;
      s.height = 64;
      const g = s.getContext("2d");
      if (!g) return s;
      const grad = g.createLinearGradient(0, 0, 0, 64);
      grad.addColorStop(0, `rgba(${color},0)`);
      grad.addColorStop(0.2, `rgba(${color},0.9)`);
      grad.addColorStop(0.3, `rgba(${color},1)`);
      grad.addColorStop(0.55, `rgba(${color},0.4)`);
      grad.addColorStop(1, `rgba(${color},0)`);
      g.fillStyle = grad;
      g.fillRect(0, 0, 1, 64);
      return s;
    };

    const readTheme = () => {
      light = document.documentElement.dataset.theme === "light";
      const s = getComputedStyle(document.documentElement);
      const accent = rgb((light ? s.getPropertyValue("--accent-text") : s.getPropertyValue("--accent")) || "#c6f36b");
      const teal = light ? "38,128,112" : "84,214,178";
      const blue = light ? "70,92,170" : "120,150,255";
      ribbons = [
        { color: teal, y: 0.12, amp: 0.07, len: 0.34, speed: 0.06, k: 1.1, phase: 0, alpha: light ? 0.12 : 0.24 },
        { color: accent, y: 0.2, amp: 0.06, len: 0.26, speed: -0.045, k: 1.7, phase: 2.1, alpha: light ? 0.1 : 0.2 },
        { color: blue, y: 0.06, amp: 0.05, len: 0.22, speed: 0.035, k: 0.8, phase: 4.2, alpha: light ? 0.07 : 0.15 },
      ];
      sprites = ribbons.map((r) => strip(r.color));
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
      lw = Math.ceil(w / LOW);
      lh = Math.ceil(h / LOW);
      low.width = lw;
      low.height = lh;
    };

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scroll = max > 0 ? window.scrollY / max : 0;
    };

    const spawnMeteor = (now: number, x?: number, y?: number) => {
      const dir = (x === undefined ? Math.random() < 0.5 : x < w / 2) ? 1 : -1; // fly toward the far side
      const ang = 0.35 + Math.random() * 0.3; // radians below horizontal
      const speed = Math.max(w, 700) * (0.9 + Math.random() * 0.5); // px per second
      meteors.push({
        x: x ?? (dir > 0 ? w * (0.05 + Math.random() * 0.5) : w * (0.45 + Math.random() * 0.5)),
        y: y ?? h * Math.random() * 0.35,
        vx: Math.cos(ang) * speed * dir,
        vy: Math.sin(ang) * speed,
        born: now,
        life: 700 + Math.random() * 500,
      });
    };

    const drawAurora = (t: number) => {
      lctx.clearRect(0, 0, lw, lh);
      lctx.globalCompositeOperation = light ? "source-over" : "lighter";
      const drift = scrollEase * 0.35; // curtains sink a little as you read down the page
      ribbons.forEach((r, ri) => {
        const sprite = sprites[ri];
        for (let x = 0; x < lw; x++) {
          const X = x / lw;
          const wave =
            Math.sin(X * r.k * 6 + t * r.speed * 10 + r.phase) * 0.6 +
            Math.sin(X * r.k * 13 - t * r.speed * 7 + r.phase * 1.7) * 0.3 +
            Math.sin(X * 31 + t * 0.4 + r.phase) * 0.1;
          // the curtain leans toward the pointer
          const bump = pointer.lean * Math.exp(-Math.pow((X - pointer.x) * 4, 2)) * 0.05;
          const top = lh * (r.y + drift * (0.4 + ri * 0.2) + r.amp * wave - bump);
          const len = lh * r.len * (0.55 + 0.45 * Math.sin(X * 7 + t * 0.25 + r.phase));
          // bright folds travel along the curtain
          const rays = 0.45 + 0.55 * Math.pow(Math.max(0, Math.sin(X * 24 - t * 0.9 * Math.sign(r.speed) + r.phase)), 2);
          lctx.globalAlpha = r.alpha * rays;
          lctx.drawImage(sprite, x, top - len * 0.2, 1.6, len * 1.2);
        }
      });
      lctx.globalAlpha = 1;
      lctx.globalCompositeOperation = "source-over";

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(low, 0, 0, w, h);
    };

    const drawMeteors = (now: number, dt: number) => {
      meteors = meteors.filter((m) => now - m.born < m.life);
      for (const m of meteors) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        const age = (now - m.born) / m.life;
        const fade = age < 0.15 ? age / 0.15 : 1 - (age - 0.15) / 0.85;
        const tail = 0.12; // seconds of trail
        const tx = m.x - m.vx * tail;
        const ty = m.y - m.vy * tail;
        const g = ctx.createLinearGradient(m.x, m.y, tx, ty);
        g.addColorStop(0, light ? `rgba(30,30,28,${0.55 * fade})` : `rgba(255,255,245,${0.95 * fade})`);
        g.addColorStop(0.25, light ? `rgba(30,30,28,${0.2 * fade})` : `rgba(200,230,255,${0.4 * fade})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        if (!light) {
          const glow = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 6);
          glow.addColorStop(0, `rgba(255,255,240,${0.8 * fade})`);
          glow.addColorStop(1, "rgba(255,255,240,0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(m.x, m.y, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!document.hidden) {
        scrollEase += (scroll - scrollEase) * Math.min(1, dt * 3);
        pointer.lean += ((pointer.on ? 1 : 0) - pointer.lean) * Math.min(1, dt * 2);
        ctx.clearRect(0, 0, w, h);
        drawAurora(now / 1000);
        if (now > nextMeteor) {
          spawnMeteor(now);
          nextMeteor = now + 3500 + Math.random() * 5000;
        }
        drawMeteors(now, dt);
      }
      raf = requestAnimationFrame(frame);
    };

    readTheme();
    resize();
    onScroll();
    if (reduce) {
      ctx.clearRect(0, 0, w, h);
      drawAurora(0);
    } else raf = requestAnimationFrame(frame);

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX / w;
      pointer.on = e.clientY < h * 0.6;
    };
    const onLeave = () => {
      pointer.on = false;
    };
    const onDown = (e: PointerEvent) => {
      if (reduce) return;
      // don't fire when clicking buttons or links
      if ((e.target as Element | null)?.closest?.("a, button, input, [role='button'], [role='img']")) return;
      spawnMeteor(performance.now(), e.clientX, e.clientY);
    };
    const onResize = () => {
      resize();
      onScroll();
      if (reduce) drawAurora(0);
    };
    const onTheme = () => {
      readTheme();
      if (reduce) {
        ctx.clearRect(0, 0, w, h);
        drawAurora(0);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("themechange", onTheme);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("themechange", onTheme);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0" />;
}
