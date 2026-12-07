"use client";

import { useEffect, useRef } from "react";

type Vec = { x: number; y: number };
type FingerSpec = { hip: Vec; rest: number; l1: number; l2: number; w: number; group: 0 | 1 };
type Finger = FingerSpec & { foot: Vec; from: Vec; to: Vec; t: number; stepping: boolean; tap: number };

// Front view of a hand standing upright on four fingertips. Body frame: origin on the
// ground under the hand, y up is negative, thumb on the -x side.
const S = 0.95;
const SPECS: FingerSpec[] = [
  { hip: { x: -11.5, y: -30 }, rest: -19, l1: 17, l2: 16, w: 9.4, group: 0 }, // index
  { hip: { x: -3.8, y: -30.5 }, rest: -6.5, l1: 17.5, l2: 17, w: 9.8, group: 1 }, // middle
  { hip: { x: 3.8, y: -30 }, rest: 6.5, l1: 17, l2: 16.5, w: 9.2, group: 0 }, // ring
  { hip: { x: 11, y: -28.5 }, rest: 18, l1: 15.5, l2: 15, w: 8.2, group: 1 }, // pinky
];
const KEEP_AWAY = 46;
const MAX_SPEED = 4.2;
const STEP_TIME = 0.12;

const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.trim().replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

/** Ticks across a path, like stitches over a scar. */
function stitches(ctx: CanvasRenderingContext2D, pts: Vec[], every: number, len: number, holes = false) {
  let acc = every / 2;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const seg = dist(a, b);
    const nx = -(b.y - a.y) / seg;
    const ny = (b.x - a.x) / seg;
    while (acc <= seg) {
      const t = acc / seg;
      const x = a.x + (b.x - a.x) * t;
      const y = a.y + (b.y - a.y) * t;
      ctx.beginPath();
      ctx.moveTo(x - nx * len, y - ny * len);
      ctx.lineTo(x + nx * len, y + ny * len);
      ctx.stroke();
      if (holes) {
        ctx.fillStyle = "rgba(74,40,40,0.55)";
        for (const sgn of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(x + nx * len * sgn * 1.15, y + ny * len * sgn * 1.15, 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      acc += every;
    }
    acc -= seg;
  }
}

const curve = (p0: Vec, p1: Vec, p2: Vec, p3: Vec, n = 14): Vec[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return {
      x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
      y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
    };
  });

// Skin palette: pale, slightly grey-mauve, lit from the upper left.
const SKIN = { hi: "#f1e4df", base: "#d9c4c0", mid: "#bfa6a3", shade: "#8f7672", deep: "#4a3836" };
const THREAD = "#2b1f1e";
const SCAR = "rgba(128,72,74,0.55)";

/** A rounded, tapered segment from a to b with cylinder shading. */
function limb(ctx: CanvasRenderingContext2D, a: Vec, b: Vec, wa: number, wb: number, outline = true) {
  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  const px = -Math.sin(ang);
  const py = Math.cos(ang);
  const wm = Math.max(wa, wb) / 2;
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  ctx.beginPath();
  ctx.moveTo(a.x + px * (wa / 2), a.y + py * (wa / 2));
  ctx.lineTo(b.x + px * (wb / 2), b.y + py * (wb / 2));
  ctx.arc(b.x, b.y, wb / 2, ang + Math.PI / 2, ang - Math.PI / 2, true);
  ctx.lineTo(a.x - px * (wa / 2), a.y - py * (wa / 2));
  ctx.arc(a.x, a.y, wa / 2, ang - Math.PI / 2, ang + Math.PI / 2, true);
  ctx.closePath();
  // light comes from the upper left: pick which side of the limb faces it
  const lit = px * -0.6 + py * -0.8 > 0 ? 1 : -1;
  const g = ctx.createLinearGradient(mx + px * wm * lit, my + py * wm * lit, mx - px * wm * lit, my - py * wm * lit);
  g.addColorStop(0, SKIN.mid);
  g.addColorStop(0.22, SKIN.hi);
  g.addColorStop(0.5, SKIN.base);
  g.addColorStop(0.82, SKIN.mid);
  g.addColorStop(1, SKIN.shade);
  ctx.fillStyle = g;
  ctx.fill();
  if (outline) {
    ctx.strokeStyle = "rgba(60,44,42,0.85)";
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
}

/** Skin crease across a joint. */
function crease(ctx: CanvasRenderingContext2D, at: Vec, ang: number, w: number, n = 2) {
  const px = -Math.sin(ang);
  const py = Math.cos(ang);
  ctx.strokeStyle = "rgba(74,56,54,0.55)";
  ctx.lineWidth = 0.7;
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * 1.3;
    const cx = at.x + Math.cos(ang) * o;
    const cy = at.y + Math.sin(ang) * o;
    ctx.beginPath();
    ctx.moveTo(cx + px * w * 0.32, cy + py * w * 0.32);
    ctx.quadraticCurveTo(cx + Math.cos(ang) * 0.8, cy + Math.sin(ang) * 0.8, cx - px * w * 0.32, cy - py * w * 0.32);
    ctx.stroke();
  }
}

/** Fingernail lying along a segment from a (base) toward b (tip). */
function nail(ctx: CanvasRenderingContext2D, a: Vec, b: Vec, w: number) {
  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  const len = dist(a, b);
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(ang);
  const x0 = len * 0.3;
  const x1 = len + w * 0.32;
  const hw = w * 0.32;
  const g = ctx.createLinearGradient(0, -hw, 0, hw);
  g.addColorStop(0, "#f6ebe8");
  g.addColorStop(0.5, "#dcc2c0");
  g.addColorStop(1, "#b39593");
  ctx.beginPath();
  ctx.moveTo(x0, -hw);
  ctx.lineTo(x1 - hw, -hw);
  ctx.quadraticCurveTo(x1, -hw, x1, 0);
  ctx.quadraticCurveTo(x1, hw, x1 - hw, hw);
  ctx.lineTo(x0, hw);
  ctx.quadraticCurveTo(x0 - hw * 0.7, 0, x0, -hw);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = "rgba(74,56,54,0.7)";
  ctx.lineWidth = 0.7;
  ctx.stroke();
  // shine
  ctx.strokeStyle = "rgba(255,255,255,0.7)";
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(x0 + 1.2, -hw * 0.45);
  ctx.lineTo(x1 - hw * 1.2, -hw * 0.45);
  ctx.stroke();
  ctx.restore();
}

/** A healed cut: puckered line, then thread crossing it with tiny holes. */
function scar(ctx: CanvasRenderingContext2D, pts: Vec[], every: number, len: number) {
  ctx.strokeStyle = SCAR;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (const p of pts.slice(1)) ctx.lineTo(p.x, p.y);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,240,236,0.35)";
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y - 1.3);
  for (const p of pts.slice(1)) ctx.lineTo(p.x, p.y - 1.3);
  ctx.stroke();
  ctx.strokeStyle = THREAD;
  ctx.lineWidth = 0.95;
  stitches(ctx, pts, every, len, true);
}

/**
 * A stitched-up hand that stands on its fingertips and walks after the cursor. Fingers
 * step in an alternating gait, it turns round to face where it's going, leans into the
 * walk, taps its fingers while it waits (faster over links), and hops when you click.
 * Hidden on touch screens and for reduced motion; toggle it from the ⌘K menu.
 */
export default function HandCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const fine = window.matchMedia("(pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let enabled = (() => {
      try {
        return localStorage.getItem("hand") !== "off";
      } catch {
        return true;
      }
    })();

    let w = window.innerWidth;
    let h = window.innerHeight;
    let fg = "#ecebe6";
    const pos: Vec = { x: w - 110, y: h - 100 };
    const vel: Vec = { x: 0, y: 0 };
    let face = -1; // 1 = thumb leads to the right; eases through 0 when it turns round
    let faceWant = -1;
    let lean = 0;
    let bob = 0;
    const mouse: Vec = { x: w / 2, y: h / 2 };
    let mouseIn = false;
    let overLink = false;
    let hop = 0;
    let idleSince = performance.now();
    let nextTap = 0;
    let tapIdx = 0;
    let last = performance.now();
    let raf = 0;
    const shared = window as unknown as { __critter?: Vec | null };

    // Body frame → screen, for the hand itself (leans and bobs).
    const toWorld = (p: Vec): Vec => {
      const x = p.x * S * face;
      const y = p.y * S;
      const c = Math.cos(lean);
      const sn = Math.sin(lean);
      return { x: pos.x + x * c - y * sn, y: pos.y - bob + x * sn + y * c };
    };
    const restFoot = (f: FingerSpec): Vec => ({ x: pos.x + f.rest * S * face, y: pos.y });

    const fingers: Finger[] = SPECS.map((sp) => {
      const f = restFoot(sp);
      return {
        ...sp,
        l1: sp.l1 * S,
        l2: sp.l2 * S,
        w: sp.w * S,
        foot: { ...f },
        from: { ...f },
        to: { ...f },
        t: 1,
        stepping: false,
        tap: 0,
      };
    });

    const readColors = () => {
      const s = getComputedStyle(document.documentElement);
      fg = s.getPropertyValue("--fg").trim() || fg;
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const update = (now: number, dt: number) => {
      // Walk to a spot just below the cursor so it looks up at it.
      const gx = mouse.x;
      const gy = mouse.y + 62;
      const dx = gx - pos.x;
      const dy = gy - pos.y;
      const d = Math.hypot(dx, dy);
      let tx = 0;
      let ty = 0;
      if (mouseIn && d > KEEP_AWAY) {
        const sp = Math.min((d - KEEP_AWAY) * 0.07, MAX_SPEED);
        tx = (dx / d) * sp;
        ty = (dy / d) * sp;
      }
      const k = 1 - Math.pow(0.85, dt * 60);
      vel.x += (tx - vel.x) * k;
      vel.y += (ty - vel.y) * k;
      pos.x = Math.max(-40, Math.min(w + 40, pos.x + vel.x * dt * 60));
      pos.y = Math.max(40, Math.min(h + 60, pos.y + vel.y * dt * 60));

      const speed = Math.hypot(vel.x, vel.y);
      if (Math.abs(vel.x) > 0.5) faceWant = vel.x > 0 ? 1 : -1;
      else if (mouseIn && speed < 0.3 && Math.abs(mouse.x - pos.x) > 30) faceWant = mouse.x > pos.x ? 1 : -1;
      face += (faceWant - face) * (1 - Math.pow(0.8, dt * 60));
      lean += (Math.max(-0.22, Math.min(0.22, vel.x * 0.05)) - lean) * (1 - Math.pow(0.88, dt * 60));
      if (speed > 0.3) idleSince = now;

      const leadLen = Math.min(12, speed * 3);
      const lead = speed > 0.01 ? { x: (vel.x / speed) * leadLen, y: (vel.y / speed) * leadLen } : { x: 0, y: 0 };
      const stepTime = Math.max(0.06, STEP_TIME - speed * 0.008);
      const busy = [false, false];
      for (const f of fingers) if (f.stepping) busy[f.group] = true;

      for (const f of fingers) {
        if (f.stepping) {
          f.t = Math.min(1, f.t + dt / stepTime);
          const e = ease(f.t);
          f.foot.x = f.from.x + (f.to.x - f.from.x) * e;
          f.foot.y = f.from.y + (f.to.y - f.from.y) * e;
          if (f.t >= 1) f.stepping = false;
          continue;
        }
        const rest = restFoot(f);
        rest.x += lead.x;
        rest.y += lead.y;
        const err = dist(f.foot, rest);
        const settling = now - idleSince > 250 && err > 2.5;
        const overstretched = dist(toWorld(f.hip), f.foot) > (f.l1 + f.l2) * 1.08;
        if (overstretched || ((err > 12 || settling) && !busy[1 - f.group])) {
          f.from = { ...f.foot };
          f.to = { x: rest.x, y: rest.y };
          f.t = 0;
          f.stepping = true;
          busy[f.group] = true;
        }
      }

      // Drum the fingers while waiting: index → pinky, quicker over links.
      const idle = now - idleSince;
      if (idle > 1200 && now > nextTap) {
        fingers[face > 0 ? 3 - tapIdx : tapIdx].tap = 1;
        tapIdx = (tapIdx + 1) % 4;
        nextTap = now + (overLink ? 90 : 160) + (tapIdx === 0 ? (overLink ? 250 : 900) : 0);
      }
      for (const f of fingers) f.tap = Math.max(0, f.tap - dt / 0.16);
      hop *= Math.pow(0.86, dt * 60);
      // Body rises a touch on each step, and on a hop.
      let lifted = 0;
      for (const f of fingers) if (f.stepping) lifted = Math.max(lifted, Math.sin(Math.PI * f.t));
      bob += (lifted * 2.5 + hop * 10 - bob) * (1 - Math.pow(0.7, dt * 60));
    };

    const drawFinger = (f: Finger) => {
      const hip = toWorld(f.hip);
      const lift = f.stepping ? Math.sin(Math.PI * f.t) : f.tap > 0 ? Math.sin(Math.PI * f.tap) : 0;
      let foot = { x: f.foot.x, y: f.foot.y - lift * 7 };
      let d = dist(hip, foot);
      const reach = f.l1 + f.l2 - 0.4;
      if (d > reach) {
        foot = { x: hip.x + ((foot.x - hip.x) / d) * reach, y: hip.y + ((foot.y - hip.y) / d) * reach };
        d = reach;
      }
      d = Math.max(Math.abs(f.l1 - f.l2) + 1, d);
      const a = Math.atan2(foot.y - hip.y, foot.x - hip.x);
      const b = Math.acos(Math.max(-1, Math.min(1, (f.l1 * f.l1 + d * d - f.l2 * f.l2) / (2 * f.l1 * d))));
      const k1 = { x: hip.x + Math.cos(a + b) * f.l1, y: hip.y + Math.sin(a + b) * f.l1 };
      const k2 = { x: hip.x + Math.cos(a - b) * f.l1, y: hip.y + Math.sin(a - b) * f.l1 };
      // Knuckles bow outward, away from the middle of the hand.
      const side = Math.sign(hip.x - pos.x) || 1;
      const knee = (k1.x - k2.x) * side > 0 ? k1 : k2;
      // split the lower bone into middle + tip, with the pad curling outward a touch
      const ka = Math.atan2(foot.y - knee.y, foot.x - knee.x);
      const mid = {
        x: knee.x + (foot.x - knee.x) * 0.52 + -Math.sin(ka) * side * 0.9,
        y: knee.y + (foot.y - knee.y) * 0.52,
      };
      ctx.strokeStyle = "rgba(60,44,42,0.9)";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = f.w * 0.94 + 2.2;
      ctx.beginPath();
      ctx.moveTo(hip.x, hip.y);
      ctx.lineTo(knee.x, knee.y);
      ctx.lineTo(mid.x, mid.y);
      ctx.lineTo(foot.x, foot.y);
      ctx.stroke();
      limb(ctx, hip, knee, f.w, f.w * 0.94, false);
      limb(ctx, knee, mid, f.w * 0.94, f.w * 0.88, false);
      limb(ctx, mid, foot, f.w * 0.88, f.w * 0.8, false);
      crease(ctx, knee, Math.atan2(mid.y - hip.y, mid.x - hip.x), f.w, 3);
      crease(ctx, mid, Math.atan2(foot.y - knee.y, foot.x - knee.x), f.w * 0.9, 2);
      nail(ctx, mid, foot, f.w * 0.85);

      if (f.tap > 0 && f.tap < 0.35) {
        const r = (0.35 - f.tap) * 26;
        ctx.strokeStyle = rgba(fg, 0.3 * (f.tap / 0.35));
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(f.foot.x, f.foot.y, r, r * 0.35, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const drawBody = (now: number) => {
      ctx.save();
      ctx.translate(pos.x, pos.y - bob);
      ctx.rotate(lean);
      ctx.scale(S * face, S);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      // back of the hand, wrist above it
      const shape = () => {
        ctx.beginPath();
        ctx.moveTo(-16.5, -30);
        ctx.bezierCurveTo(-19.5, -41, -16, -55, -12, -63);
        ctx.bezierCurveTo(-11.4, -70, -11.6, -78, -11.2, -86);
        ctx.lineTo(11.2, -86);
        ctx.bezierCurveTo(11.6, -78, 11.4, -70, 12, -63);
        ctx.bezierCurveTo(16.5, -53, 18.5, -41, 15.5, -29);
        ctx.quadraticCurveTo(11.5, -25, 7.5, -28.5);
        ctx.quadraticCurveTo(4, -25.6, 0, -28.8);
        ctx.quadraticCurveTo(-4, -25.6, -7.6, -28.8);
        ctx.quadraticCurveTo(-12.5, -25.4, -16.5, -30);
        ctx.closePath();
      };
      shape();
      const rg = ctx.createRadialGradient(-6, -50, 2, -2, -48, 30);
      rg.addColorStop(0, SKIN.hi);
      rg.addColorStop(0.5, SKIN.base);
      rg.addColorStop(1, SKIN.mid);
      ctx.fillStyle = rg;
      ctx.fill();
      const side = ctx.createLinearGradient(-18, 0, 18, 0);
      side.addColorStop(0, "rgba(143,118,114,0.35)");
      side.addColorStop(0.18, "rgba(143,118,114,0)");
      side.addColorStop(0.7, "rgba(143,118,114,0)");
      side.addColorStop(1, "rgba(74,56,54,0.55)");
      ctx.fillStyle = side;
      ctx.fill();

      ctx.save();
      shape();
      ctx.clip();
      // tendons fanning from the wrist to each knuckle
      for (const [x, s2] of [[-11.5, -1], [-3.8, -0.3], [3.8, 0.3], [11, 1]] as const) {
        ctx.strokeStyle = "rgba(255,246,242,0.18)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(s2 * 3, -64);
        ctx.quadraticCurveTo(x * 0.6, -46, x, -33);
        ctx.stroke();
        ctx.strokeStyle = "rgba(120,96,94,0.12)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(s2 * 3 + 1.4, -64);
        ctx.quadraticCurveTo(x * 0.6 + 1.4, -46, x + 1.3, -33);
        ctx.stroke();
      }
      // a faint vein
      ctx.strokeStyle = "rgba(110,120,150,0.13)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-4, -84);
      ctx.bezierCurveTo(-6, -70, 2, -62, -1, -52);
      ctx.moveTo(-2.2, -60);
      ctx.quadraticCurveTo(5, -55, 7, -46);
      ctx.stroke();
      // knuckles: lit bump + wrinkles
      for (const x of [-11.5, -3.8, 3.8, 11]) {
        const kg = ctx.createRadialGradient(x - 1, -33, 0.5, x, -32.5, 5);
        kg.addColorStop(0, "rgba(255,248,244,0.75)");
        kg.addColorStop(1, "rgba(255,248,244,0)");
        ctx.fillStyle = kg;
        ctx.beginPath();
        ctx.arc(x, -32.5, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(74,56,54,0.4)";
        ctx.lineWidth = 0.6;
        for (const r of [2.4, 3.6]) {
          ctx.beginPath();
          ctx.arc(x, -30.5, r, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
        }
      }
      ctx.restore();

      ctx.strokeStyle = "rgba(60,44,42,0.9)";
      ctx.lineWidth = 1.4;
      shape();
      ctx.stroke();

      // the cut end of the wrist, sewn shut
      const cut = ctx.createRadialGradient(-2, -86.5, 0.5, 0, -86, 11);
      cut.addColorStop(0, "#7c4f4f");
      cut.addColorStop(0.7, "#9a6a68");
      cut.addColorStop(1, SKIN.mid);
      ctx.beginPath();
      ctx.ellipse(0, -86, 11.2, 3.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = cut;
      ctx.fill();
      ctx.strokeStyle = "rgba(60,44,42,0.9)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.strokeStyle = THREAD;
      ctx.lineWidth = 0.9;
      for (let i = -8; i <= 8; i += 4) {
        ctx.beginPath();
        ctx.moveTo(i - 1, -88.6);
        ctx.lineTo(i + 1, -83.6);
        ctx.stroke();
      }

      // scars
      scar(ctx, curve({ x: -11.4, y: -75 }, { x: -4, y: -72.5 }, { x: 4, y: -77 }, { x: 11.4, y: -74 }), 3, 2.1);
      scar(ctx, curve({ x: -15, y: -49 }, { x: -7, y: -54 }, { x: 0, y: -42 }, { x: 10, y: -45.5 }), 3.2, 2.2);
      scar(ctx, curve({ x: 2.5, y: -61 }, { x: 6, y: -57 }, { x: 10, y: -59 }, { x: 14.5, y: -52 }, 8), 3, 1.9);

      // thumb hanging along the side, swinging a little
      const sway = Math.sin(now / 380) * 0.08 + Math.min(0.3, Math.abs(vel.x) * 0.05);
      ctx.save();
      ctx.translate(-14.5, -48);
      ctx.rotate(sway);
      const t0 = { x: 0, y: 0 };
      const t1 = { x: -8.5, y: 10 };
      const t2 = { x: -7.5, y: 22 };
      ctx.strokeStyle = "rgba(60,44,42,0.9)";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(t0.x, t0.y);
      ctx.lineTo(t1.x, t1.y);
      ctx.lineTo(t2.x, t2.y);
      ctx.stroke();
      limb(ctx, t0, t1, 11.5, 10, false);
      limb(ctx, t1, t2, 10, 8.6, false);
      crease(ctx, t1, Math.atan2(t2.y - t0.y, t2.x - t0.x), 9, 3);
      nail(ctx, t1, t2, 8.2);
      ctx.restore();

      ctx.restore();
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      const sh = ctx.createRadialGradient(pos.x, pos.y + 1, 1, pos.x, pos.y + 1, 28);
      sh.addColorStop(0, "rgba(0,0,0,0.32)");
      sh.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sh;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + 1, 28 - bob, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // far-side fingers behind the hand, near-side in front
      const order = [...fingers].sort((a, b) => (a.hip.x - b.hip.x) * face);
      for (const f of order.slice(0, 2)) drawFinger(f);
      for (const f of order.slice(2)) drawFinger(f);
      drawBody(now);
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      update(now, dt);
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    const active = () => enabled && fine.matches && !reduce.matches;
    const start = () => {
      cancelAnimationFrame(raf);
      if (!active()) {
        shared.__critter = null;
        ctx.clearRect(0, 0, w, h);
        canvas.style.display = "none";
        return;
      }
      shared.__critter = pos;
      canvas.style.display = "block";
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouseIn = true;
      const el = e.target as Element | null;
      overLink = Boolean(el?.closest?.("a, button, [role='button'], input"));
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) mouseIn = false;
    };
    const onDown = () => {
      hop = 1;
    };
    const onToggle = () => {
      enabled = !enabled;
      try {
        localStorage.setItem("hand", enabled ? "on" : "off");
      } catch {}
      start();
    };

    readColors();
    resize();
    start();

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseout", onOut);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("themechange", readColors);
    window.addEventListener("hand-toggle", onToggle);
    fine.addEventListener("change", start);
    reduce.addEventListener("change", start);

    return () => {
      cancelAnimationFrame(raf);
      shared.__critter = null;
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseout", onOut);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("themechange", readColors);
      window.removeEventListener("hand-toggle", onToggle);
      fine.removeEventListener("change", start);
      reduce.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[55]" style={{ display: "none" }} />;
}
