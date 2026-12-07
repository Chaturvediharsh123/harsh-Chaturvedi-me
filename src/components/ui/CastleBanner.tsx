"use client";

import { useEffect, useRef } from "react";
import LocalTime from "./LocalTime";

type Drop = { x: number; y: number; len: number; v: number };
type Splash = { x: number; y: number; born: number };
type Seg = { x1: number; y1: number; x2: number; y2: number; depth: number };
type Cloud = { x: number; y: number; r: number; v: number };

/**
 * Moving hero scene, drawn live: a castle on a cliff in the rain. Clouds drift over the
 * moon, rain slants with the wind, windows flicker, bats circle the towers, fog rolls
 * past, a bare tree sways, and lightning strikes now and then (or when you click).
 * The pointer tilts the wind and shifts the layers for depth.
 */
export default function CastleBanner({ timeZone }: { timeZone: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    let lastT = 0;
    let light = false;
    let accent = "198,243,107";
    let drops: Drop[] = [];
    let splashes: Splash[] = [];
    let tree: Seg[] = [];
    let clouds: Cloud[] = [];
    const mouse = { x: 0.5, y: 0.5, on: false };
    const par = { x: 0, y: 0 };
    const storm = { flash: 0, next: 0, bolt: [] as { x: number; y: number }[] };

    const readTheme = () => {
      light = document.documentElement.dataset.theme === "light";
      const n = parseInt((getComputedStyle(document.documentElement).getPropertyValue("--accent") || "#c6f36b").trim().replace("#", ""), 16);
      accent = `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
    };

    let seedVal = 11;
    const rnd = () => (seedVal = (seedVal * 16807) % 2147483647) / 2147483647;

    const growTree = (x: number, y: number, len: number, ang: number, depth: number) => {
      if (depth > 6 || len < 3) return;
      const x2 = x + Math.cos(ang) * len;
      const y2 = y + Math.sin(ang) * len;
      tree.push({ x1: x, y1: y, x2, y2, depth });
      const n = depth < 2 ? 2 : rnd() > 0.35 ? 2 : 1;
      for (let i = 0; i < n; i++) growTree(x2, y2, len * (0.66 + rnd() * 0.12), ang + (i === 0 ? -1 : 1) * (0.32 + rnd() * 0.4), depth + 1);
    };

    const setup = () => {
      seedVal = 11;
      drops = Array.from({ length: Math.round((w * h) / 950) }, () => ({ x: rnd() * w * 1.2, y: rnd() * h, len: 8 + rnd() * 14, v: 9 + rnd() * 7 }));
      splashes = [];
      tree = [];
      growTree(w * 0.12, h * 0.9, h * 0.17, -Math.PI / 2 - 0.08, 0);
      clouds = Array.from({ length: 9 }, () => ({ x: rnd() * w * 1.3, y: h * (0.05 + rnd() * 0.3), r: h * (0.12 + rnd() * 0.16), v: 0.12 + rnd() * 0.25 }));
    };

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      setup();
    };

    const strike = (t: number) => {
      storm.flash = 1;
      storm.next = t + 6000 + Math.random() * 7000;
      const bolt = [{ x: w * (0.3 + Math.random() * 0.5), y: 0 }];
      while (bolt[bolt.length - 1].y < h * 0.55) {
        const p = bolt[bolt.length - 1];
        bolt.push({ x: p.x + (Math.random() - 0.5) * 34, y: p.y + 10 + Math.random() * 18 });
      }
      storm.bolt = bolt;
    };

    // Castle, drawn in units where 1 = h/300, anchored at its base centre.
    const castle = (cx: number, gy: number, time: number) => {
      const s = h / 300;
      const X = (u: number) => cx + u * s;
      const Y = (u: number) => gy - u * s;
      const sil = light ? "#2b2a27" : "#07070b";
      const rim = light ? "rgba(255,255,255,0.18)" : `rgba(200,210,235,${(0.08 + storm.flash * 0.5).toFixed(3)})`;
      ctx.fillStyle = sil;

      const rect = (x0: number, x1: number, top: number) => ctx.fillRect(X(x0), Y(top), (x1 - x0) * s, top * s + 2);
      const roof = (x0: number, x1: number, base: number, apex: number) => {
        ctx.beginPath();
        ctx.moveTo(X(x0 - 4), Y(base));
        ctx.lineTo(X((x0 + x1) / 2), Y(apex));
        ctx.lineTo(X(x1 + 4), Y(base));
        ctx.closePath();
        ctx.fill();
      };
      const crenels = (x0: number, x1: number, top: number) => {
        for (let x = x0; x < x1 - 2; x += 7) ctx.fillRect(X(x), Y(top + 5), 4 * s, 5 * s);
      };
      const flag = (x: number, top: number, ph: number) => {
        ctx.fillRect(X(x) - 0.6 * s, Y(top + 16), 1.2 * s, 16 * s);
        ctx.beginPath();
        ctx.moveTo(X(x), Y(top + 16));
        const wave = Math.sin(time * 5 + ph) * 3;
        ctx.quadraticCurveTo(X(x + 8), Y(top + 15 + wave * 0.4), X(x + 15), Y(top + 13 + wave));
        ctx.lineTo(X(x), Y(top + 10));
        ctx.closePath();
        ctx.fill();
      };

      // cliff it stands on
      ctx.beginPath();
      ctx.moveTo(X(-190), gy + 40 * s);
      ctx.bezierCurveTo(X(-150), Y(4), X(-110), Y(8), X(-60), Y(2));
      ctx.lineTo(X(130), Y(2));
      ctx.bezierCurveTo(X(160), Y(-6), X(190), Y(-30), X(220), gy + 40 * s);
      ctx.closePath();
      ctx.fill();

      // walls and towers
      rect(-120, 125, 34);
      crenels(-120, 125, 34);
      rect(-42, 42, 112);
      crenels(-42, 42, 112);
      rect(-14, 14, 162);
      roof(-14, 14, 162, 222);
      flag(0, 222, 0);
      rect(-92, -58, 150);
      roof(-92, -58, 150, 204);
      flag(-75, 204, 1.3);
      rect(52, 82, 136);
      roof(52, 82, 136, 184);
      rect(102, 120, 92);
      roof(102, 120, 92, 124);
      rect(-132, -112, 70);
      roof(-132, -112, 70, 100);

      // rim light from the moon / lightning on the left edges
      ctx.fillStyle = rim;
      for (const [x0, top] of [[-92, 150], [-14, 162], [52, 136], [-42, 112], [-132, 70], [102, 92]] as const) {
        ctx.fillRect(X(x0), Y(top), 1.4 * s, top * s);
      }

      // gate
      ctx.fillStyle = light ? "#141311" : "#000000";
      ctx.beginPath();
      ctx.moveTo(X(-10), Y(0));
      ctx.lineTo(X(-10), Y(18));
      ctx.quadraticCurveTo(X(0), Y(30), X(10), Y(18));
      ctx.lineTo(X(10), Y(0));
      ctx.closePath();
      ctx.fill();

      // windows: a few glow and flicker like candles
      const windows: [number, number][] = [
        [-80, 118], [-70, 92], [-4, 140], [4, 140], [-28, 80], [24, 80], [-28, 52], [62, 108], [72, 80], [108, 66], [-124, 46], [0, 100],
      ];
      windows.forEach(([x, y], i) => {
        const lit = i % 3 !== 2;
        const flick = lit ? 0.55 + 0.45 * Math.abs(Math.sin(time * (2 + (i % 4)) + i * 1.7)) * (Math.sin(time * 0.3 + i) > -0.85 ? 1 : 0.2) : 0;
        if (lit) {
          const g = ctx.createRadialGradient(X(x + 2), Y(y - 4), 0, X(x + 2), Y(y - 4), 14 * s);
          g.addColorStop(0, `rgba(${accent},${(0.22 * flick).toFixed(3)})`);
          g.addColorStop(1, `rgba(${accent},0)`);
          ctx.fillStyle = g;
          ctx.fillRect(X(x - 12), Y(y + 10), 28 * s, 28 * s);
        }
        ctx.fillStyle = lit ? `rgba(${accent},${(0.35 + 0.6 * flick).toFixed(3)})` : light ? "#0e0d0b" : "#15161c";
        ctx.beginPath();
        ctx.moveTo(X(x), Y(y - 8));
        ctx.lineTo(X(x), Y(y - 2));
        ctx.quadraticCurveTo(X(x + 2), Y(y + 1), X(x + 4), Y(y - 2));
        ctx.lineTo(X(x + 4), Y(y - 8));
        ctx.closePath();
        ctx.fill();
      });
    };

    const bat = (x: number, y: number, size: number, flap: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x - size * 0.6, y - size * 0.5 * flap, x - size, y + size * 0.1 * flap);
      ctx.quadraticCurveTo(x - size * 0.5, y + size * 0.05, x, y + size * 0.25);
      ctx.quadraticCurveTo(x + size * 0.5, y + size * 0.05, x + size, y + size * 0.1 * flap);
      ctx.quadraticCurveTo(x + size * 0.6, y - size * 0.5 * flap, x, y);
      ctx.fill();
    };

    const draw = (t: number) => {
      const time = t / 1000;
      // Rain keeps falling even with reduced motion (just slower); only lightning is skipped.
      const motion = reduce ? 0.4 : 1;
      const step = lastT ? Math.min(3, (t - lastT) / 16.67) : 1;
      lastT = t;
      par.x += ((mouse.on ? mouse.x - 0.5 : 0) - par.x) * 0.05;
      par.y += ((mouse.on ? mouse.y - 0.5 : 0) - par.y) * 0.05;
      if (!reduce && t > storm.next) {
        if (storm.next === 0) storm.next = t + 2500;
        else strike(t);
      }
      storm.flash *= 0.9;
      const fl = storm.flash;
      // a lightning flash flickers twice
      const flicker = fl > 0.05 ? fl * (0.6 + 0.4 * Math.sin(t / 22)) : 0;

      // sky
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      if (light) {
        sky.addColorStop(0, "#c9c7c2");
        sky.addColorStop(1, "#e7e4dd");
      } else {
        sky.addColorStop(0, "#0b0c12");
        sky.addColorStop(0.6, "#171a25");
        sky.addColorStop(1, "#1f2230");
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      if (flicker > 0) {
        ctx.fillStyle = `rgba(220,226,245,${(flicker * (light ? 0.35 : 0.28)).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }

      // moon behind the clouds
      const mx = w * 0.3 - par.x * 12;
      const my = h * 0.26 - par.y * 6;
      const mr = Math.min(30, h * 0.11);
      const halo = ctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 5);
      halo.addColorStop(0, light ? "rgba(255,255,255,0.6)" : "rgba(214,220,240,0.18)");
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = light ? "#fbfaf7" : "#dfe2ea";
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();

      // drifting clouds
      for (const c of clouds) {
        c.x -= c.v * motion * step;
        if (c.x < -c.r * 2) c.x = w + c.r * 2;
        const cx = c.x - par.x * 20;
        const g = ctx.createRadialGradient(cx, c.y, 0, cx, c.y, c.r);
        const base = light ? "120,118,112" : "36,40,54";
        g.addColorStop(0, `rgba(${base},${light ? 0.35 : 0.75})`);
        g.addColorStop(1, `rgba(${base},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(cx, c.y, c.r * 1.8, c.r * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // lightning bolt
      if (fl > 0.25 && storm.bolt.length) {
        ctx.strokeStyle = `rgba(235,240,255,${fl.toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.shadowColor = "rgba(200,215,255,0.9)";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        storm.bolt.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // distant hills
      ctx.fillStyle = light ? "#b9b5ac" : "#12141c";
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + 10; x += 10) {
        const xx = x + par.x * 18;
        ctx.lineTo(x, h * 0.74 + Math.sin(xx * 0.008) * h * 0.05 + Math.sin(xx * 0.021 + 2) * h * 0.02);
      }
      ctx.lineTo(w, h);
      ctx.fill();

      // castle
      const cx = w * (w < 640 ? 0.62 : 0.66) - par.x * 30;
      const gy = h * 0.82;
      castle(cx, gy, time * motion);

      // bats circling the towers
      for (let i = 0; i < 4; i++) {
        const ph = i * 1.9;
        const bx = cx + Math.sin(time * 0.5 * motion + ph) * h * 0.45;
        const by = gy - h * 0.62 + Math.sin(time * 1.1 * motion + ph * 1.3) * h * 0.08;
        bat(bx, by, 5 + (i % 2) * 2, Math.sin(time * 14 * motion + ph), light ? "#2b2a27" : "#05050a");
      }

      // fog rolling past
      for (let i = 0; i < 3; i++) {
        const fx = ((time * (10 + i * 6) * motion + i * w * 0.4) % (w * 1.6)) - w * 0.3 - par.x * 40;
        const fy = h * (0.8 + i * 0.05);
        const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, w * 0.35);
        const base = light ? "255,255,255" : "120,128,150";
        g.addColorStop(0, `rgba(${base},${light ? 0.35 : 0.12})`);
        g.addColorStop(1, `rgba(${base},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(fx, fy, w * 0.35, h * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // foreground ground and a bare tree swaying
      ctx.fillStyle = light ? "#3a3833" : "#040406";
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + 10; x += 10) {
        const xx = x + par.x * 60;
        ctx.lineTo(x, h * 0.9 + Math.sin(xx * 0.012 + 1) * h * 0.025);
      }
      ctx.lineTo(w, h);
      ctx.fill();
      ctx.strokeStyle = light ? "#3a3833" : "#040406";
      ctx.lineCap = "round";
      const sway = Math.sin(time * 1.3 * motion) * 0.012 + par.x * 0.01;
      const tx = -par.x * 60;
      for (const sgm of tree) {
        const k = sgm.depth * sgm.depth * sway * h * 0.08;
        ctx.lineWidth = Math.max(0.8, (7 - sgm.depth) * 1.3 * (h / 300));
        ctx.beginPath();
        ctx.moveTo(sgm.x1 + tx + (sgm.depth ? (sgm.depth - 1) * (sgm.depth - 1) * sway * h * 0.08 : 0), sgm.y1);
        ctx.lineTo(sgm.x2 + tx + k, sgm.y2);
        ctx.stroke();
      }

      // rain, slanted by the wind (the pointer pushes it)
      const wind = 0.18 + par.x * 0.5;
      ctx.strokeStyle = light ? "rgba(40,40,46,0.28)" : `rgba(190,200,225,${(0.22 + flicker * 0.3).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const d of drops) {
        d.y += d.v * motion * step;
        d.x += d.v * wind * motion * step;
        if (d.y > h * 0.92) {
          if (Math.random() < 0.3) splashes.push({ x: d.x, y: h * 0.9 + Math.random() * h * 0.08, born: t });
          d.y = -d.len - Math.random() * h * 0.3;
          d.x = Math.random() * w * 1.2 - w * 0.2 * Math.sign(wind);
        }
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * wind, d.y - d.len);
      }
      ctx.stroke();

      // splashes
      splashes = splashes.filter((sp) => t - sp.born < 320);
      ctx.strokeStyle = light ? "rgba(40,40,46,0.3)" : "rgba(190,200,225,0.35)";
      for (const sp of splashes) {
        const k = (t - sp.born) / 320;
        ctx.globalAlpha = 1 - k;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, 2 + k * 5, 0.6 + k * 1.2, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // bottom fade so the clock reads well
      const fade = ctx.createLinearGradient(0, h * 0.6, 0, h);
      fade.addColorStop(0, "rgba(0,0,0,0)");
      fade.addColorStop(1, light ? "rgba(246,244,239,0.35)" : "rgba(0,0,0,0.35)");
      ctx.fillStyle = fade;
      ctx.fillRect(0, h * 0.6, w, h * 0.4);
    };

    const loop = (t: number) => {
      if (visible && !document.hidden) draw(t);
      else lastT = 0;
      raf = requestAnimationFrame(loop);
    };

    readTheme();
    resize();
    raf = requestAnimationFrame(loop);

    const onMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) / r.width;
      mouse.y = (e.clientY - r.top) / r.height;
      mouse.on = true;
    };
    const onLeave = () => {
      mouse.on = false;
    };
    const onClick = () => {
      if (!reduce) strike(performance.now());
    };
    const onTheme = () => readTheme();
    const ro = new ResizeObserver(() => resize());
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(wrap);
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);
    wrap.addEventListener("click", onClick);
    window.addEventListener("themechange", onTheme);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      wrap.removeEventListener("click", onClick);
      window.removeEventListener("themechange", onTheme);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="relative h-[240px] cursor-pointer overflow-hidden rounded-2xl border border-line bg-elev sm:h-[290px] lg:h-[340px]"
      role="img"
      aria-label="Animated scene: a castle on a cliff in the rain at night, with lightning, bats and fog"
    >
      <canvas ref={canvasRef} className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4 font-mono text-[10px] uppercase tracking-[0.2em] text-muted sm:p-5">
        <span>fig. 01 — the long night</span>
        <span className="hidden sm:inline">click for lightning</span>
      </div>
      <div className="pointer-events-none absolute right-4 bottom-3 text-right sm:right-6 sm:bottom-5">
        <LocalTime timeZone={timeZone} seconds className="block font-serif text-[2.4rem] leading-none text-fg tabular-nums sm:text-[3.4rem]" />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">India · IST</span>
      </div>
    </div>
  );
}
