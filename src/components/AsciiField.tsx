import { useEffect, useRef } from "react";
import { cn } from "../lib/utils";

/*
 * AsciiField: an animated background of sparse, flickering characters on a
 * grid, denser through the middle band. Short code snippets type themselves
 * out across the grid now and then, and characters near the mouse light up
 * in the accent colour.
 *
 * Colours: characters use the element's own `color` (set it with a text-*
 * class); highlights use the site's `--accent-color`.
 *
 * Performance:
 * - Canvas 2D (works everywhere, incl. browsers with WebGL disabled).
 * - The grid ticks ~16 times a second, not every frame, and each tick
 *   repaints only the cells that changed (a few dozen), never the whole canvas.
 * - Stops while off screen or in a background tab. No layout reads per tick:
 *   size comes from ResizeObserver, the pointer rect is cached until scroll.
 * - prefers-reduced-motion: painted once, then left still.
 */

const CHARSET = "0123456789abcdef{}[]()<>/=+-*;:.$#_";
const MONO_FONT =
  'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';

const CONFIG = {
  /** Font size in CSS px (phones, then wider screens). */
  fontSize: [11, 13],
  /** Grid pitch as a multiple of the font size (sparse, like a code dump). */
  pitchX: 1.7,
  pitchY: 1.8,
  /** Chance a cell is filled: base + extra in a horizontal band (0–1 of height). */
  density: 0.1,
  bandDensity: 0.42,
  bandCentre: 0.55,
  bandWidth: 0.24,
  /** Chance a filled cell uses the accent colour. */
  accentChance: 0.05,
  /** Cell opacity range for plain characters. */
  alpha: [0.12, 0.34],
  snippetAlpha: 0.5,
  /** Ticks per second, and share of cells that change each tick. */
  tickMs: 60,
  churn: 0.012,
  /** Snippets: how many at once, typing speed (ticks/char) and hold time. */
  maxSnippets: 2,
  snippetEveryMs: 2400,
  snippetHoldMs: 3200,
  /** Mouse highlight radius in cells, and how fast it fades per tick. */
  hoverRadius: 5,
  heatDecay: 0.82,
  /** Ticks over which the initial grid is painted in (top to bottom). */
  bootTicks: 8,
  maxDpr: 2,
} as const;

type Snippet = {
  text: string;
  start: number; // first cell index
  span: number; // cells covered
  shown: number; // characters typed so far
  holdUntil: number;
  erasing: boolean;
};

type AsciiFieldProps = {
  className?: string;
  /** Code fragments that occasionally type themselves out across the grid. */
  snippets?: readonly string[];
};

const AsciiField = ({ className, snippets = [] }: AsciiFieldProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const host = root?.parentElement;
    if (!root || !canvas || !ctx || !host) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const style = getComputedStyle(root);
    const baseColor = style.color;
    const accentColor =
      style.getPropertyValue("--accent-color").trim() || "#ff2340";
    const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxDpr);

    // Grid state (rebuilt on resize)
    let cols = 0;
    let rows = 0;
    let cellW = 0;
    let cellH = 0;
    let fontSize: number = CONFIG.fontSize[1];
    let glyph = new Int16Array(0); // -1 = empty
    let alpha = new Float32Array(0);
    let accent = new Uint8Array(0);
    let locked = new Uint8Array(0); // part of a snippet
    let fillChance = new Float32Array(0);
    let heat = new Float32Array(0);
    const hot = new Set<number>();
    const active: Snippet[] = [];
    let nextSnippetAt = 0;

    let timer = 0;
    let visible = false;
    let resizeTimer = 0;
    let paintedRows = 0; // rows drawn so far by the boot-up reveal

    const randomChar = () => Math.floor(Math.random() * CHARSET.length);

    /** Repaints one grid cell; a hot (hovered) empty cell shows a random glyph. */
    const paintCell = (i: number) => {
      const x = (i % cols) * cellW;
      const y = Math.floor(i / cols) * cellH;
      ctx.clearRect(x, y, cellW, cellH);
      const h = heat[i];
      const g = glyph[i];
      if (g < 0 && h < 0.05) return;
      ctx.globalAlpha = Math.min(1, (g >= 0 ? alpha[i] : 0) + h * 0.8);
      ctx.fillStyle = accent[i] || h > 0.35 ? accentColor : baseColor;
      ctx.fillText(CHARSET[g >= 0 ? g : randomChar()], x, y);
    };

    const build = () => {
      const w = Math.round(root.clientWidth);
      const h = Math.round(root.clientHeight);
      if (!w || !h) return;
      fontSize = CONFIG.fontSize[w < 640 ? 0 : 1];
      cellW = Math.round(fontSize * CONFIG.pitchX);
      cellH = Math.round(fontSize * CONFIG.pitchY);
      cols = Math.ceil(w / cellW);
      rows = Math.ceil(h / cellH);
      const n = cols * rows;

      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${fontSize}px ${MONO_FONT}`;
      ctx.textBaseline = "top";

      glyph = new Int16Array(n).fill(-1);
      alpha = new Float32Array(n);
      accent = new Uint8Array(n);
      locked = new Uint8Array(n);
      fillChance = new Float32Array(n);
      heat = new Float32Array(n);
      hot.clear();
      active.length = 0;

      const [aMin, aMax] = CONFIG.alpha;
      for (let i = 0; i < n; i++) {
        const v = Math.floor(i / cols) / rows;
        const band = Math.exp(
          -(((v - CONFIG.bandCentre) / CONFIG.bandWidth) ** 2),
        );
        fillChance[i] = CONFIG.density + CONFIG.bandDensity * band;
        alpha[i] = aMin + Math.random() * (aMax - aMin);
        accent[i] = Math.random() < CONFIG.accentChance ? 1 : 0;
        if (Math.random() < fillChance[i]) glyph[i] = randomChar();
      }

      ctx.clearRect(0, 0, w, h);
      paintedRows = 0;
      if (reduceMotion) {
        // Without motion: paint everything now and show a few snippets typed
        paintRows(rows);
        for (let k = 0; k < CONFIG.maxSnippets + 1; k++) spawnSnippet(true);
      }
      // Otherwise the first ticks paint it in slices (see tick)
    };

    // ---- Snippets -----------------------------------------------------------

    /*
     * A snippet is drawn as normal, tightly spaced code text (not one glyph
     * per grid cell) over a run of cells that it locks while it is visible.
     */
    const spawnSnippet = (instant = false) => {
      if (!snippets.length || cols < 12) return;
      const text = snippets[Math.floor(Math.random() * snippets.length)];
      const span = Math.ceil(ctx.measureText(text).width / cellW) + 1;
      if (span > cols - 2) return;
      const row = 1 + Math.floor(Math.random() * (rows - 2));
      const col = 1 + Math.floor(Math.random() * (cols - span - 1));
      const start = row * cols + col;
      for (let k = 0; k < span; k++) if (locked[start + k]) return; // overlaps another
      for (let k = 0; k < span; k++) {
        locked[start + k] = 1;
        glyph[start + k] = -1;
      }
      const snippet: Snippet = {
        text,
        start,
        span,
        shown: instant ? text.length : 0,
        holdUntil: Infinity,
        erasing: false,
      };
      active.push(snippet);
      paintSnippet(snippet);
    };

    const paintSnippet = (s: Snippet) => {
      const x = (s.start % cols) * cellW;
      const y = Math.floor(s.start / cols) * cellH;
      ctx.clearRect(x, y, s.span * cellW, cellH);
      ctx.globalAlpha = CONFIG.snippetAlpha;
      ctx.fillStyle = baseColor;
      ctx.fillText(s.text.slice(0, s.shown), x, y);
    };

    const stepSnippets = (now: number) => {
      if (now >= nextSnippetAt && active.length < CONFIG.maxSnippets) {
        spawnSnippet();
        nextSnippetAt = now + CONFIG.snippetEveryMs * (0.6 + Math.random());
      }
      for (let s = active.length - 1; s >= 0; s--) {
        const sn = active[s];
        if (!sn.erasing && sn.shown < sn.text.length) {
          sn.shown++; // type one character per tick
          paintSnippet(sn);
          if (sn.shown === sn.text.length)
            sn.holdUntil = now + CONFIG.snippetHoldMs;
        } else if (!sn.erasing && now >= sn.holdUntil) {
          sn.erasing = true;
        } else if (sn.erasing) {
          // Erase two characters per tick, from the end
          sn.shown = Math.max(0, sn.shown - 2);
          paintSnippet(sn);
          if (sn.shown === 0) {
            for (let k = 0; k < sn.span; k++) locked[sn.start + k] = 0;
            active.splice(s, 1);
          }
        }
      }
    };

    // ---- Tick -------------------------------------------------------------

    /** Paints the next `count` rows of the initial grid. */
    const paintRows = (count: number) => {
      const end = Math.min(rows, paintedRows + count);
      for (let i = paintedRows * cols; i < end * cols; i++)
        if (glyph[i] >= 0) paintCell(i);
      paintedRows = end;
    };

    const tick = () => {
      timer = 0;
      const now = performance.now();
      const n = glyph.length;

      // Flicker: change, clear or fill a few random cells
      const changes = Math.ceil(n * CONFIG.churn);
      for (let c = 0; c < changes; c++) {
        const i = Math.floor(Math.random() * n);
        if (locked[i]) continue;
        if (glyph[i] >= 0) glyph[i] = Math.random() < 0.7 ? randomChar() : -1;
        else if (Math.random() < fillChance[i]) glyph[i] = randomChar();
        else continue;
        paintCell(i);
      }

      // Boot-up reveal: the first paint is spread over ~8 ticks, top to
      // bottom, instead of one long task while the mode-switch curtain moves
      if (paintedRows < rows) paintRows(Math.ceil(rows / CONFIG.bootTicks));

      stepSnippets(now);

      // Mouse highlight fades out
      for (const i of hot) {
        heat[i] *= CONFIG.heatDecay;
        if (heat[i] < 0.05) {
          heat[i] = 0;
          hot.delete(i);
        }
        if (!locked[i]) paintCell(i);
      }

      schedule();
    };

    const schedule = () => {
      if (!timer && visible && !reduceMotion && !document.hidden)
        timer = window.setTimeout(tick, CONFIG.tickMs);
    };
    const stop = () => {
      clearTimeout(timer);
      timer = 0;
    };

    // ---- Pointer (mouse only: touch has no hover) ---------------------------

    let rect: DOMRect | null = null;
    const listeners = new AbortController();
    const opts = { passive: true, signal: listeners.signal };
    if (!reduceMotion) {
      host.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType !== "mouse" || !cols) return;
          rect ??= root.getBoundingClientRect();
          const cx = (e.clientX - rect.left) / cellW;
          const cy = (e.clientY - rect.top) / cellH;
          const r = CONFIG.hoverRadius;
          for (
            let y = Math.max(0, Math.floor(cy - r));
            y <= Math.min(rows - 1, cy + r);
            y++
          ) {
            for (
              let x = Math.max(0, Math.floor(cx - r));
              x <= Math.min(cols - 1, cx + r);
              x++
            ) {
              const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r;
              if (d >= 1) continue;
              const i = y * cols + x;
              const h = 1 - d;
              if (h > heat[i]) {
                heat[i] = h;
                hot.add(i);
              }
            }
          }
        },
        opts,
      );
      window.addEventListener("scroll", () => (rect = null), opts);
    }

    // ---- Lifecycle --------------------------------------------------------

    const ro = new ResizeObserver(() => {
      rect = null;
      clearTimeout(resizeTimer);
      // First size immediately, later resizes once they settle
      if (!cols) build();
      else resizeTimer = window.setTimeout(build, 150);
    });
    ro.observe(root);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else stop();
    });
    io.observe(root);

    const onVisibility = () => (document.hidden ? stop() : schedule());
    document.addEventListener("visibilitychange", onVisibility, opts);

    return () => {
      stop();
      clearTimeout(resizeTimer);
      ro.disconnect();
      io.disconnect();
      listeners.abort();
    };
  }, [snippets]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={cn("pointer-events-none overflow-hidden", className)}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
};

export default AsciiField;
