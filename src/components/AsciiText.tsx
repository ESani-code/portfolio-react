import { useEffect, useRef } from "react";
import { cn } from "../lib/utils";

/*
 * AsciiText: draws a word as a dense field of small, scrambling ASCII
 * characters on a canvas. The characters drift around the word until it
 * scrolls into view, then fall under gravity and assemble into the letters.
 * The cursor pushes them away and they spring back; a click or tap scatters /
 * reassembles them.
 *
 * The word is drawn in the element's own font (`font-display`) and colour
 * (`text-*`), so it is styled from the outside like any other text. Letters
 * are spaced apart (CONFIG.letterSpacing) so they stay distinct once broken
 * up into characters.
 *
 * Rendering: a tiny software sprite renderer. Each glyph is rasterised once
 * into an alpha mask; a frame copies the masks of the moving characters into
 * one RGBA buffer and uploads it with a single putImageData. With thousands
 * of small characters this measured ~3× faster than one drawImage call per
 * character (3.7 ms vs 11.9 ms per frame on a laptop, 19 vs 64 ms at 4× CPU
 * throttling), and it is never slower on phones.
 *
 * Performance:
 * - Characters at rest are "parked" in a base buffer, so a frame is one
 *   buffer copy plus a blit per *moving* character (e.g. those near the
 *   cursor). Homes sit on the character grid, so a parked character is
 *   erased or repainted by touching only its own cell.
 * - Nothing is built until the footer is about a screen away (in idle time).
 * - The frame loop runs only while the canvas is on screen and something is
 *   moving. At rest a slow timer swaps a few glyphs, repainting only their cells.
 * - Particle state lives in typed arrays; nothing is allocated per frame, and
 *   no DOM layout is read per frame (ResizeObserver size, pointer offsetX/Y).
 * - prefers-reduced-motion: the word is drawn once, assembled and still.
 */

const GLYPHS = "01#@&%$+*=ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const MONO_FONT =
  'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';
/** Advance width of a monospace glyph, as a fraction of its font size. */
const MONO_ADVANCE = 0.6;

const CONFIG = {
  /** Character height = container width × this, within the bounds below (CSS px). */
  cellPerWidth: 1 / 150,
  minCell: 7,
  maxCell: 10,
  /** Letter spacing of the word, in em of the display font. */
  letterSpacing: 0.1,
  /** Raster pixels per character column when sampling the word into the grid. */
  sampleScale: 4,
  /** Ink coverage (0–1) a cell needs to become part of a letter. */
  coverage: 0.45,
  /** How far (in character heights) idle characters wander from their letter. */
  scatterCells: 14,
  /** Falling: CSS px/frame² and the energy kept on each floor bounce. */
  gravity: 0.6,
  bounce: 0.3,
  fallMs: 900,
  /** Assembling: tween length, plus a left-to-right stagger. */
  formMs: 1000,
  staggerMs: 500,
  /** Cursor push: radius & strength in character heights, then spring back. */
  repelCells: 13,
  repelStrength: 1.4,
  springBack: 0.09,
  /** Distance (CSS px) from home at which a character snaps back and parks. */
  parkDistance: 0.25,
  /** Chance per glyph per frame of swapping character while moving. */
  scrambleRate: 0.012,
  /** At rest: a few glyphs keep swapping on a slow timer. */
  shimmerMs: 110,
  shimmerRate: 0.02,
  /** Visible fraction of the canvas that triggers the first reveal. */
  revealAt: 0.5,
  /** Device-pixel-ratio cap: glyphs are only a few px tall, so they need 2×
   *  to stay crisp on phones; 3× would more than double the fill cost. */
  maxDpr: 2,
} as const;

type Phase = "scattered" | "falling" | "tweening" | "formed";

/** The character grid the word was laid out on (cells are glyph-shaped). */
type Grid = {
  /** Cell width & height, CSS px. */
  cw: number;
  ch: number;
  cols: number;
  rows: number;
  offsetX: number;
  height: number;
  /** Top-left corner of every cell covered by the letters, as x,y pairs. */
  targets: Float32Array;
};

type Particles = {
  count: number;
  /** Current position (top-left of the glyph cell, CSS px). */
  x: Float32Array;
  y: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  /** Resting position (always on the grid). */
  hx: Float32Array;
  hy: Float32Array;
  /** Position inside the word. */
  tx: Float32Array;
  ty: Float32Array;
  /** Tween start position & start delay (ms). */
  fx: Float32Array;
  fy: Float32Array;
  delay: Float32Array;
  glyph: Uint8Array;
  /** 1 while the particle rests at home and lives in the base buffer. */
  parked: Uint8Array;
  /** Grid cell of the home, and a linked list of particles per cell. */
  home: Int32Array;
  next: Int32Array;
};

/** Alpha masks of every glyph, side by side, plus the packed ink colour. */
type Glyphs = {
  mask: Uint8Array;
  w: number;
  h: number;
  stride: number;
  rgb: number;
};

/** Device-pixel buffers: `frame` is shown, `base` holds parked characters. */
type Surface = {
  w: number;
  h: number;
  image: ImageData;
  frame: Uint32Array;
  base: Uint32Array;
};

const clamp = (v: number, min: number, max: number) =>
  v < min ? min : v > max ? max : v;
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const randomGlyph = () => Math.floor(Math.random() * GLYPHS.length);

// RGBA bytes read as one 32-bit word depend on the platform's byte order
const LITTLE_ENDIAN = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
const ALPHA_SHIFT = LITTLE_ENDIAN ? 24 : 0;
const packRgb = (r: number, g: number, b: number) =>
  LITTLE_ENDIAN ? (b << 16) | (g << 8) | r : (r << 24) | (g << 16) | (b << 8);

const create2d = (w: number, h: number) => {
  const canvas =
    typeof OffscreenCanvas === "function"
      ? new OffscreenCanvas(w, h)
      : Object.assign(document.createElement("canvas"), {
          width: w,
          height: h,
        });
  return canvas.getContext("2d", { willReadFrequently: true }) as
    CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
};

/**
 * Lays the text out across the container width, letter by letter with extra
 * spacing, on a grid of glyph-shaped cells, and finds every cell the letters
 * cover.
 */
function rasterizeWord(
  lines: string[],
  family: string,
  width: number,
): Grid | null {
  const ch = clamp(width * CONFIG.cellPerWidth, CONFIG.minCell, CONFIG.maxCell);
  const cw = ch * MONO_ADVANCE;
  const cols = Math.floor(width / cw);
  const offsetX = (width - cols * cw) / 2;

  const measure = create2d(1, 1);
  if (!measure || cols < 1) return null;

  // Measure at a 100px reference size
  measure.font = `100px ${family}`;
  const spacing = CONFIG.letterSpacing * 100;
  const layout = lines.map((line) => {
    const chars = [...line];
    const advances = chars.map((c) => measure.measureText(c).width);
    const metrics = measure.measureText(line);
    return {
      chars,
      advances,
      width:
        advances.reduce((sum, a) => sum + a, 0) + spacing * (chars.length - 1),
      ascent: metrics.actualBoundingBoxAscent,
      descent: metrics.actualBoundingBoxDescent,
    };
  });
  const widest = Math.max(...layout.map((l) => l.width));
  const ascent = Math.max(...layout.map((l) => l.ascent));
  const descent = Math.max(...layout.map((l) => l.descent));
  if (!(widest > 0)) return null;

  // Fit the widest line inside a small margin
  const marginX = cw * 2;
  const marginY = ch;
  const scale = (cols * cw - 2 * marginX) / widest;
  const lineHeight = (ascent + descent) * scale;
  const gap = lineHeight * 0.18;
  const contentHeight =
    lines.length * lineHeight + (lines.length - 1) * gap + 2 * marginY;
  const rows = Math.ceil(contentHeight / ch);
  const offsetY = (rows * ch - contentHeight) / 2;

  // Draw the text at `sampleScale` raster px per column, then measure ink per cell
  const ss = CONFIG.sampleScale;
  const k = ss / cw; // raster px per CSS px
  const rasterW = cols * ss;
  const rasterH = Math.ceil(rows * ch * k);
  const ctx = create2d(rasterW, rasterH);
  if (!ctx) return null;
  ctx.font = `${100 * scale * k}px ${family}`;
  layout.forEach((line, i) => {
    let x = marginX;
    const baseline =
      offsetY + marginY + i * (lineHeight + gap) + ascent * scale;
    line.chars.forEach((c, j) => {
      ctx.fillText(c, x * k, baseline * k);
      x += (line.advances[j] + spacing) * scale;
    });
  });

  const alpha = ctx.getImageData(0, 0, rasterW, rasterH).data;
  const targets: number[] = [];
  for (let row = 0; row < rows; row++) {
    const y0 = Math.floor(row * ch * k);
    const y1 = Math.min(rasterH, Math.floor((row + 1) * ch * k));
    const threshold = CONFIG.coverage * (y1 - y0) * ss * 255;
    for (let col = 0; col < cols; col++) {
      let ink = 0;
      for (let y = y0; y < y1; y++) {
        let i = (y * rasterW + col * ss) * 4 + 3;
        for (let sx = 0; sx < ss; sx++, i += 4) ink += alpha[i];
      }
      if (ink >= threshold) targets.push(offsetX + col * cw, row * ch);
    }
  }

  return {
    cw,
    ch,
    cols,
    rows,
    offsetX,
    height: rows * ch,
    targets: Float32Array.from(targets),
  };
}

/** Rasterises every glyph once into an alpha mask at device resolution. */
function buildGlyphs(grid: Grid, dpr: number, color: string): Glyphs | null {
  const w = Math.max(1, Math.round(grid.cw * dpr));
  const h = Math.max(1, Math.round(grid.ch * dpr));
  const stride = w * GLYPHS.length;
  const ctx = create2d(stride, h);
  if (!ctx) return null;

  // Resolve the CSS colour (any syntax) to RGB by painting one pixel
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  ctx.clearRect(0, 0, 1, 1);

  ctx.font = `${Math.min(w / MONO_ADVANCE, h) * 0.95}px ${MONO_FONT}`;
  ctx.fillStyle = "#000";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0; i < GLYPHS.length; i++)
    ctx.fillText(GLYPHS[i], i * w + w / 2, h / 2);

  const data = ctx.getImageData(0, 0, stride, h).data;
  const mask = new Uint8Array(stride * h);
  for (let i = 0; i < mask.length; i++) mask[i] = data[i * 4 + 3];
  return { mask, w, h, stride, rgb: packRgb(r, g, b) };
}

/** Copies glyph `g` into `dst` at device position (ox, oy), keeping the
 *  stronger alpha where characters overlap (they share one colour). */
function blit(
  dst: Uint32Array,
  dstW: number,
  dstH: number,
  glyphs: Glyphs,
  g: number,
  ox: number,
  oy: number,
) {
  const { mask, w, h, stride, rgb } = glyphs;
  const x0 = Math.max(0, -ox);
  const y0 = Math.max(0, -oy);
  const x1 = Math.min(w, dstW - ox);
  const y1 = Math.min(h, dstH - oy);
  for (let y = y0; y < y1; y++) {
    let d = (oy + y) * dstW + ox + x0;
    let s = y * stride + g * w + x0;
    for (let x = x0; x < x1; x++, d++, s++) {
      const a = mask[s];
      if (a > ((dst[d] >>> ALPHA_SHIFT) & 255))
        dst[d] = rgb | (a << ALPHA_SHIFT);
    }
  }
}

/** Zeroes a rectangle of a device-pixel buffer. */
function clearRect(
  dst: Uint32Array,
  dstW: number,
  dstH: number,
  ox: number,
  oy: number,
  w: number,
  h: number,
) {
  const x0 = Math.max(0, ox);
  const x1 = Math.min(dstW, ox + w);
  if (x1 <= x0) return;
  for (let y = Math.max(0, oy); y < Math.min(dstH, oy + h); y++)
    dst.fill(0, y * dstW + x0, y * dstW + x1);
}

function createParticles(grid: Grid, width: number): Particles {
  const count = grid.targets.length / 2;
  const f32 = () => new Float32Array(count);
  const p: Particles = {
    count,
    x: f32(),
    y: f32(),
    vx: f32(),
    vy: f32(),
    hx: f32(),
    hy: f32(),
    tx: f32(),
    ty: f32(),
    fx: f32(),
    fy: f32(),
    delay: f32(),
    glyph: new Uint8Array(count),
    parked: new Uint8Array(count),
    home: new Int32Array(count),
    next: new Int32Array(count),
  };
  for (let i = 0; i < count; i++) {
    p.tx[i] = grid.targets[i * 2];
    p.ty[i] = grid.targets[i * 2 + 1];
    // Assemble as a left-to-right sweep with a little randomness
    p.delay[i] =
      CONFIG.staggerMs * (0.7 * (p.tx[i] / width) + 0.3 * Math.random());
    p.glyph[i] = randomGlyph();
  }
  return p;
}

/** Picks a random grid cell near each particle's letter as its resting spot. */
function scatterHomes(p: Particles, grid: Grid) {
  const { cw, ch, cols, rows, offsetX } = grid;
  const radius = CONFIG.scatterCells * ch;
  for (let i = 0; i < p.count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.random() * radius;
    const col = clamp(
      Math.round((p.tx[i] - offsetX + Math.cos(angle) * dist) / cw),
      0,
      cols - 1,
    );
    const row = clamp(
      Math.round((p.ty[i] + Math.sin(angle) * dist) / ch),
      0,
      rows - 1,
    );
    p.hx[i] = offsetX + col * cw;
    p.hy[i] = row * ch;
  }
}

type AsciiTextProps = {
  text: string;
  /** Below this container width (px) each word gets its own line. */
  stackBelow?: number;
  className?: string;
};

const AsciiText = ({ text, stackBelow = 640, className }: AsciiTextProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // Font & colour come from the element's classes (e.g. font-display text-accent-color)
    const style = getComputedStyle(root);
    const family = style.fontFamily;
    const color = style.color;
    const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxDpr);
    const toDevice = (v: number) => Math.round(v * dpr);

    let disposed = false;
    let fontReady = false;
    let near = false;
    let width = 0;
    let grid: Grid | null = null;
    let glyphs: Glyphs | null = null;
    let surface: Surface | null = null;
    let p: Particles | null = null;
    let cellHead = new Int32Array(0);

    let phase: Phase = "scattered";
    let afterTween: Phase = "formed";
    let phaseStart = 0;
    let revealed = false;
    let visibleRatio = 0;
    const pointer = { x: 0, y: 0, active: false };

    let frame = 0;
    let shimmer = 0;
    let resizeTimer = 0;
    let lastTime = 0;

    // ---- Base buffer (parked characters) ------------------------------------

    const blitInto = (dst: Uint32Array, i: number, x: number, y: number) => {
      if (!p || !glyphs || !surface) return;
      blit(
        dst,
        surface.w,
        surface.h,
        glyphs,
        p.glyph[i],
        toDevice(x),
        toDevice(y),
      );
    };

    /** Links every particle into the grid cell of its home. */
    const indexHomes = () => {
      if (!p || !grid) return;
      cellHead.fill(-1);
      for (let i = 0; i < p.count; i++) {
        const c =
          Math.round(p.hy[i] / grid.ch) * grid.cols +
          Math.round((p.hx[i] - grid.offsetX) / grid.cw);
        p.home[i] = c;
        p.next[i] = cellHead[c];
        cellHead[c] = i;
      }
    };

    /** Repaints one cell of the base buffer from the particles parked in it. */
    const repaintCell = (i: number) => {
      if (!p || !glyphs || !surface) return;
      const { base, w, h } = surface;
      clearRect(
        base,
        w,
        h,
        toDevice(p.hx[i]),
        toDevice(p.hy[i]),
        glyphs.w,
        glyphs.h,
      );
      for (let j = cellHead[p.home[i]]; j !== -1; j = p.next[j])
        if (p.parked[j]) blitInto(base, j, p.hx[j], p.hy[j]);
    };

    const park = (i: number) => {
      if (!p) return;
      p.x[i] = p.hx[i];
      p.y[i] = p.hy[i];
      p.vx[i] = 0;
      p.vy[i] = 0;
      p.parked[i] = 1;
      repaintCell(i);
    };

    const unpark = (i: number) => {
      if (!p) return;
      p.parked[i] = 0;
      repaintCell(i);
    };

    const unparkAll = () => {
      if (!p || !surface) return;
      p.parked.fill(0);
      surface.base.fill(0);
    };

    // ---- Phase changes ----------------------------------------------------

    const setHomes = (state: "formed" | "scattered") => {
      if (!p || !grid) return;
      if (state === "formed") {
        p.hx.set(p.tx);
        p.hy.set(p.ty);
      } else {
        scatterHomes(p, grid);
      }
      indexHomes();
    };

    const startFall = (now: number) => {
      if (!p) return;
      unparkAll();
      phase = "falling";
      phaseStart = now;
      for (let i = 0; i < p.count; i++) {
        p.vx[i] = (Math.random() - 0.5) * 4;
        p.vy[i] = 0.5 + Math.random() * 2;
      }
    };

    /** Eases every particle from where it is to its new home. */
    const startTween = (to: "formed" | "scattered", now: number) => {
      if (!p) return;
      unparkAll();
      setHomes(to);
      phase = "tweening";
      afterTween = to;
      phaseStart = now;
      p.fx.set(p.x);
      p.fy.set(p.y);
    };

    /** Places every particle at rest in the given state (no animation). */
    const settle = (state: "formed" | "scattered") => {
      if (!p || !surface) return;
      setHomes(state);
      phase = state;
      p.x.set(p.hx);
      p.y.set(p.hy);
      p.vx.fill(0);
      p.vy.fill(0);
      p.parked.fill(1);
      // Base is empty, so blit straight into it (no per-cell repaint)
      surface.base.fill(0);
      for (let i = 0; i < p.count; i++)
        blitInto(surface.base, i, p.hx[i], p.hy[i]);
    };

    const reveal = () => {
      if (revealed || !p || visibleRatio < CONFIG.revealAt) return;
      revealed = true;
      startFall(performance.now());
      wake();
    };

    // ---- Simulation -------------------------------------------------------

    /** Swaps glyphs of moving particles (parked ones shimmer separately). */
    const scramble = (rate: number) => {
      if (!p) return;
      for (let i = 0; i < p.count; i++)
        if (!p.parked[i] && Math.random() < rate) p.glyph[i] = randomGlyph();
    };

    /** Advances one frame; returns true while anything is still moving. */
    const step = (now: number, k: number): boolean => {
      if (!p || !grid) return false;
      const { x, y, vx, vy, hx, hy, fx, fy, delay, glyph, parked, count } = p;
      const { cw, ch, height } = grid;

      if (phase === "falling") {
        const maxX = width - cw;
        const maxY = height - ch;
        for (let i = 0; i < count; i++) {
          vy[i] += CONFIG.gravity * k;
          x[i] += vx[i] * k;
          y[i] += vy[i] * k;
          if (y[i] > maxY) {
            y[i] = maxY;
            vy[i] *= -CONFIG.bounce;
            vx[i] *= 0.8;
          }
          if (x[i] < 0 || x[i] > maxX) {
            x[i] = clamp(x[i], 0, maxX);
            vx[i] *= -1;
          }
        }
        scramble(CONFIG.scrambleRate * k);
        if (now - phaseStart >= CONFIG.fallMs) startTween("formed", now);
        return true;
      }

      if (phase === "tweening") {
        let done = true;
        for (let i = 0; i < count; i++) {
          if (parked[i]) continue;
          const t = (now - phaseStart - delay[i]) / CONFIG.formMs;
          if (t >= 1) {
            park(i); // arrived: hand it to the base buffer
            continue;
          }
          done = false;
          const e = easeOutCubic(clamp(t, 0, 1));
          x[i] = fx[i] + (hx[i] - fx[i]) * e;
          y[i] = fy[i] + (hy[i] - fy[i]) * e;
        }
        scramble(CONFIG.scrambleRate * k);
        if (done) phase = afterTween;
        return true;
      }

      // At rest (formed / scattered): cursor push + spring home
      const radius = CONFIG.repelCells * ch;
      const radius2 = radius * radius;
      const push = CONFIG.repelStrength * ch * k;
      const spring = 1 - (1 - CONFIG.springBack) ** k;
      const halfW = cw / 2;
      const halfH = ch / 2;
      let moved = 0;
      for (let i = 0; i < count; i++) {
        let near = false;
        if (pointer.active) {
          const dx = x[i] + halfW - pointer.x;
          const dy = y[i] + halfH - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < radius2) {
            near = true;
            if (parked[i]) unpark(i);
            const d = Math.sqrt(d2) || 1;
            const falloff = 1 - d / radius;
            const f = falloff * falloff * push;
            x[i] += (dx / d) * f;
            y[i] += (dy / d) * f;
            if (falloff > 0.6 && Math.random() < 0.08) glyph[i] = randomGlyph();
          }
        }
        if (parked[i]) continue;

        const ox = x[i];
        const oy = y[i];
        x[i] += (hx[i] - x[i]) * spring;
        y[i] += (hy[i] - y[i]) * spring;
        moved = Math.max(moved, Math.abs(x[i] - ox) + Math.abs(y[i] - oy));
        if (
          !near &&
          Math.abs(hx[i] - x[i]) + Math.abs(hy[i] - y[i]) < CONFIG.parkDistance
        )
          park(i);
      }
      return moved > 0.02;
    };

    /** One frame = the base buffer + every character that is not parked. */
    const draw = () => {
      if (!p || !surface) return;
      surface.frame.set(surface.base);
      for (let i = 0; i < p.count; i++)
        if (!p.parked[i]) blitInto(surface.frame, i, p.x[i], p.y[i]);
      ctx.putImageData(surface.image, 0, 0);
    };

    // ---- Scheduling -------------------------------------------------------

    const tick = (now: number) => {
      frame = 0;
      // Frame-rate independent: k = 1 at 60 fps, capped after long frames
      const k = lastTime ? Math.min((now - lastTime) / (1000 / 60), 3) : 1;
      lastTime = now;
      const moving = step(now, k);
      draw();
      if (moving && visibleRatio > 0) frame = requestAnimationFrame(tick);
      else {
        lastTime = 0;
        scheduleShimmer();
      }
    };

    /** At rest: swap a few parked glyphs, repainting only their cells. */
    const scheduleShimmer = () => {
      if (reduceMotion || visibleRatio === 0 || shimmer || frame) return;
      shimmer = window.setTimeout(() => {
        shimmer = 0;
        if (!p) return;
        for (let i = 0; i < p.count; i++) {
          if (p.parked[i] && Math.random() < CONFIG.shimmerRate) {
            p.glyph[i] = randomGlyph();
            repaintCell(i);
          }
        }
        draw();
        scheduleShimmer();
      }, CONFIG.shimmerMs);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      clearTimeout(shimmer);
      frame = 0;
      shimmer = 0;
      lastTime = 0;
    };

    function wake() {
      if (reduceMotion || !p || visibleRatio === 0) return;
      clearTimeout(shimmer);
      shimmer = 0;
      if (!frame) frame = requestAnimationFrame(tick);
    }

    // ---- Layout -----------------------------------------------------------

    let cancelIdleBuild = () => {};
    const requestBuild = () => {
      if (!near || !fontReady || width === 0) return;
      cancelIdleBuild();
      if (typeof window.requestIdleCallback === "function") {
        const id = window.requestIdleCallback(build, { timeout: 600 });
        cancelIdleBuild = () => window.cancelIdleCallback(id);
      } else {
        const id = window.setTimeout(build, 0);
        cancelIdleBuild = () => clearTimeout(id);
      }
    };

    const build = () => {
      if (disposed || !near || !fontReady || width === 0) return;
      const lines = width < stackBelow ? text.split(/\s+/) : [text];
      const nextGrid = rasterizeWord(lines, family, width);
      const nextGlyphs = nextGrid && buildGlyphs(nextGrid, dpr, color);
      if (!nextGrid || !nextGlyphs) return;

      stop();
      grid = nextGrid;
      glyphs = nextGlyphs;
      canvas.width = toDevice(width);
      canvas.height = toDevice(grid.height);
      canvas.style.height = `${grid.height}px`;
      canvas.style.aspectRatio = "auto";
      const image = ctx.createImageData(canvas.width, canvas.height);
      surface = {
        w: canvas.width,
        h: canvas.height,
        image,
        frame: new Uint32Array(image.data.buffer),
        base: new Uint32Array(canvas.width * canvas.height),
      };
      cellHead = new Int32Array(grid.cols * grid.rows);
      p = createParticles(grid, width);

      // A resize after the reveal keeps the word assembled
      settle(revealed || reduceMotion ? "formed" : "scattered");
      draw();
      reveal();
      wake();
    };

    const ro = new ResizeObserver(([entry]) => {
      const next = Math.round(entry.contentRect.width);
      if (next === width) return; // height changes come from build() itself
      const first = width === 0;
      width = next;
      clearTimeout(resizeTimer);
      if (first) requestBuild();
      else resizeTimer = window.setTimeout(build, 150);
    });
    ro.observe(root);

    // The first build waits until the footer is about a screen away, then
    // runs in idle time: never during the page intro.
    const nearIo = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near = true;
        nearIo.disconnect();
        requestBuild();
      },
      { rootMargin: "100% 0px" },
    );
    nearIo.observe(root);

    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRatio = entry.isIntersecting ? entry.intersectionRatio : 0;
        if (visibleRatio === 0) {
          stop();
          return;
        }
        reveal();
        wake();
      },
      { threshold: [0, CONFIG.revealAt] },
    );
    io.observe(canvas);

    // The word must be rasterised in the real display face, not a fallback
    document.fonts
      .load(`100px ${family}`)
      .catch(() => undefined)
      .then(() => {
        fontReady = true;
        requestBuild();
      });

    // ---- Interaction --------------------------------------------------------

    const listeners = new AbortController();
    if (!reduceMotion) {
      const opts = { passive: true, signal: listeners.signal };
      canvas.addEventListener(
        "pointermove",
        (e) => {
          pointer.x = e.offsetX;
          pointer.y = e.offsetY;
          pointer.active = true;
          wake();
        },
        opts,
      );
      const release = () => {
        pointer.active = false;
        wake();
      };
      canvas.addEventListener("pointerleave", release, opts);
      canvas.addEventListener("pointercancel", release, opts);
      canvas.addEventListener(
        "click",
        () => {
          if (phase === "formed") startTween("scattered", performance.now());
          else if (phase === "scattered") {
            revealed = true;
            startTween("formed", performance.now());
          } else return; // ignore clicks mid-animation
          wake();
        },
        opts,
      );
    }

    return () => {
      disposed = true;
      stop();
      cancelIdleBuild();
      clearTimeout(resizeTimer);
      ro.disconnect();
      nearIo.disconnect();
      io.disconnect();
      listeners.abort();
    };
  }, [text, stackBelow]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={cn("relative w-full select-none", className)}
    >
      {/* Aspect ratio is a placeholder until the word has been measured */}
      <canvas
        ref={canvasRef}
        className="block w-full cursor-pointer"
        style={{ aspectRatio: "5 / 1" }}
      />
    </div>
  );
};

export default AsciiText;
