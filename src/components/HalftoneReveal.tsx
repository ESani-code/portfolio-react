// @ts-expect-error type of CSSProperties
import { useRef, useEffect, useState, CSSProperties } from "react";
import { Renderer, Program, Triangle, Mesh, Texture } from "ogl";

const DEFAULT_SRC = "https://picsum.photos/seed/halftone-reveal/1200/800";

const hexToRgb = (hex: string): [number, number, number] => {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || "");
  return m
    ? [
        parseInt(m[1], 16) / 255,
        parseInt(m[2], 16) / 255,
        parseInt(m[3], 16) / 255,
      ]
    : [0, 0, 0];
};

type Mode = "mono" | "duotone" | "color";
type Shape = "circle" | "square" | "diamond" | "line";
type Trigger = "off" | "hover" | "always";

const MODES: Record<Mode, number> = { mono: 0, duotone: 1, color: 2 };
const SHAPES: Record<Shape, number> = {
  circle: 0,
  square: 1,
  diamond: 2,
  line: 3,
};
const TRIGGERS: Record<Trigger, number> = { off: 0, hover: 1, always: 2 };

export interface HalftoneRevealProps {
  src?: string;
  inkColor?: string;
  paperColor?: string;
  mode?: Mode;
  dotSize?: number;
  dotDensity?: number;
  angle?: number;
  shape?: Shape;
  contrast?: number;
  invert?: boolean;
  revealRadius?: number;
  edge?: number;
  follow?: number;
  idleReveal?: number;
  trigger?: Trigger;
  borderRadius?: string;
  className?: string;
  style?: CSSProperties;
}

const vertex = `#version 300 es
in vec2 position;
out vec2 vUv;
void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

// Mode & shape are baked in with #defines (see buildFragment) so the GPU
// driver only compiles the branch in use. Compiling every branch blocked the
// main thread for ~250ms+ on Windows/D3D, freezing the intro animation.
const FRAGMENT_BODY = `
precision highp float;

uniform sampler2D tMap;
uniform vec2 iResolution;
uniform vec2 uImageSize;
uniform vec2 uMouse;
uniform float uActivity;

uniform float uDotSize;
uniform float uDensity;
uniform float uAngle;
uniform vec3 uInk;
uniform vec3 uPaper;
uniform float uContrast;
uniform float uInvert;

uniform float uRevealRadius;
uniform float uEdge;
uniform float uIdleReveal;
uniform int uTrigger;

in vec2 vUv;
out vec4 fragColor;

vec2 uAspect() {
  return vec2(iResolution.x / max(iResolution.y, 1.0), 1.0);
}

vec2 coverUv(vec2 uv) {
  float ia = uImageSize.x / max(uImageSize.y, 1.0);
  float pa = iResolution.x / max(iResolution.y, 1.0);
  vec2 s = pa > ia ? vec2(1.0, ia / pa) : vec2(pa / ia, 1.0);
  return (uv - 0.5) * s + 0.5;
}

vec3 gradeRGB(vec3 c) {
  c = clamp((c - 0.5) * uContrast + 0.5, 0.0, 1.0);
  return mix(c, 1.0 - c, uInvert);
}

float shapeDist(vec2 f) {
#if SHAPE == 1
  return max(abs(f.x), abs(f.y));
#elif SHAPE == 2
  return abs(f.x) + abs(f.y);
#elif SHAPE == 3
  return abs(f.y);
#else
  return length(f);
#endif
}

mat2 rot(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

vec4 sampleCell(vec2 st, float dens, float ang) {
  vec2 rp = rot(ang) * st * dens;
  vec2 center = floor(rp) + 0.5;
  vec2 stC = rot(-ang) * (center / dens);
  vec2 uvC = stC / uAspect();
  return texture(tMap, clamp(coverUv(uvC), 0.0, 1.0));
}

float coverage(vec2 st, float dens, float ang, float ink, float rscale) {
  vec2 rp = rot(ang) * st * dens;
  vec2 f = fract(rp) - 0.5;
  float d = shapeDist(f);
  float r = sqrt(clamp(ink, 0.0, 1.0)) * 0.72 * rscale * uDotSize;
  float w = length(fwidth(rp)) * 0.6 + 1e-4;
  return smoothstep(r + w, r - w, d);
}

void main() {
  vec2 aspect = uAspect();
  vec2 st = vUv * aspect;
  float ang = radians(uAngle);

  vec2 duv = (vUv - uMouse) * aspect;
  float dist = length(duv);

  float act = uTrigger == 2 ? 1.0 : (uTrigger == 0 ? 0.0 : uActivity);
  float radius = max(uRevealRadius, 1e-4) * mix(0.4, 1.0, act);

  float px = 1.4 / max(iResolution.y, 1.0);
  float band = max(px, radius * (1.0 - clamp(uEdge, 0.0, 1.0)) * 0.45);
  float loupe = 1.0 - smoothstep(radius - band, radius + band, dist);
  float focus = clamp(max(loupe * act, uIdleReveal), 0.0, 1.0);

  float dens = uDensity;

  vec3 print;
#if MODE == 2
    vec3 gc = gradeRGB(sampleCell(st, dens, ang + radians(15.0)).rgb);
    vec3 gm = gradeRGB(sampleCell(st, dens, ang + radians(75.0)).rgb);
    vec3 gy = gradeRGB(sampleCell(st, dens, ang).rgb);
    vec3 gk = gradeRGB(sampleCell(st, dens, ang + radians(45.0)).rgb);
    float c = 1.0 - gc.r;
    float m = 1.0 - gm.g;
    float y = 1.0 - gy.b;
    float k = 1.0 - dot(gk, vec3(0.299, 0.587, 0.114));
    float gcr = min(min(c, m), y) * 0.5;
    c = clamp(c - gcr, 0.0, 1.0);
    m = clamp(m - gcr, 0.0, 1.0);
    y = clamp(y - gcr, 0.0, 1.0);
    k = clamp(max(gcr, k * k * 0.9), 0.0, 1.0);
    float covC = coverage(st, dens, ang + radians(15.0), c, 0.82);
    float covM = coverage(st, dens, ang + radians(75.0), m, 0.82);
    float covY = coverage(st, dens, ang, y, 0.82);
    float covK = coverage(st, dens, ang + radians(45.0), k, 0.78);
    print = uPaper;
    print = mix(print, print * vec3(0.10, 0.72, 0.90), covC);
    print = mix(print, print * vec3(0.92, 0.10, 0.52), covM);
    print = mix(print, print * vec3(0.98, 0.86, 0.10), covY);
    print = mix(print, print * vec3(0.08), covK);
#elif MODE == 1
    vec3 ink2 = mix(uInk.gbr, vec3(0.90, 0.24, 0.30), 0.7);
    float lumA = dot(gradeRGB(sampleCell(st, dens, ang).rgb), vec3(0.299, 0.587, 0.114));
    float lumB = dot(gradeRGB(sampleCell(st, dens, ang + radians(38.0)).rgb), vec3(0.299, 0.587, 0.114));
    float covA = coverage(st, dens, ang, 1.0 - lumA, 1.0);
    float covB = coverage(st, dens, ang + radians(38.0), pow(1.0 - lumB, 1.4), 0.92);
    print = uPaper;
    print = mix(print, ink2, covB * 0.85);
    print = mix(print, uInk, covA);
#else
    float lum = dot(gradeRGB(sampleCell(st, dens, ang).rgb), vec3(0.299, 0.587, 0.114));
    float cov = coverage(st, dens, ang, 1.0 - lum, 1.0);
    print = mix(uPaper, uInk, cov);
#endif

  float t = clamp(dist / radius, 0.0, 1.0);
  float bend = t * t * t * t;
  vec2 dir = dist > 1e-5 ? duv / dist : vec2(0.0);
  vec2 off = dir * bend * radius * 0.22 / aspect;
  vec2 ca = dir * bend * 0.0045 / aspect;
  vec3 sharp = gradeRGB(vec3(
    texture(tMap, clamp(coverUv(vUv - off - ca), 0.0, 1.0)).r,
    texture(tMap, clamp(coverUv(vUv - off), 0.0, 1.0)).g,
    texture(tMap, clamp(coverUv(vUv - off + ca), 0.0, 1.0)).b
  ));

  vec3 col = mix(print, sharp, focus);
  fragColor = vec4(col, 1.0);
}
`;

const buildFragment = (mode: number, shape: number) =>
  `#version 300 es
#define MODE ${mode}
#define SHAPE ${shape}
${FRAGMENT_BODY}`;

type HalftoneCanvasProps = Required<
  Pick<
    HalftoneRevealProps,
    | "src"
    | "inkColor"
    | "paperColor"
    | "dotSize"
    | "dotDensity"
    | "angle"
    | "shape"
    | "contrast"
    | "invert"
    | "revealRadius"
    | "edge"
    | "trigger"
    | "borderRadius"
    | "className"
  >
> & { style?: CSSProperties };

/**
 * GPU-free halftone for browsers that refuse WebGL (hardware acceleration
 * off, blocklisted GPU, Brave privacy settings). Uses the same maths as the
 * shader: a rotated grid of cells, each inked by sqrt(darkness) * 0.72, but
 * drawn once with Canvas 2D and redrawn only on resize. The hover lens is a
 * masked <img>, so moving the pointer costs no redraws.
 */
const HalftoneCanvas = ({
  src,
  inkColor,
  paperColor,
  dotSize,
  dotDensity,
  angle,
  shape,
  contrast,
  invert,
  revealRadius,
  edge,
  trigger,
  borderRadius,
  className,
  style,
}: HalftoneCanvasProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lensRef = useRef<HTMLImageElement>(null);
  // Canvas readback failed (e.g. cross-origin image): use plain artwork
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    let ready = false;
    let raf = 0;

    const draw = () => {
      if (!ready) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = Math.max(1, Math.round(container.clientWidth * dpr));
      const H = Math.max(1, Math.round(container.clientHeight * dpr));
      canvas.width = W;
      canvas.height = H;

      const cell = H / dotDensity; // device px per cell, as in the shader
      // Point-sample the artwork (cover-fitted) at CSS-pixel resolution, like
      // the shader's texture lookup. Averaging down to the cell grid would
      // flatten textured areas into solid ink.
      const sw = Math.max(1, Math.round(W / dpr));
      const sh = Math.max(1, Math.round(H / dpr));
      const probe = document.createElement("canvas");
      probe.width = sw;
      probe.height = sh;
      const pctx = probe.getContext("2d", { willReadFrequently: true });
      if (!pctx) return;
      const s = Math.max(sw / img.naturalWidth, sh / img.naturalHeight);
      const dw = img.naturalWidth * s;
      const dh = img.naturalHeight * s;
      pctx.drawImage(img, (sw - dw) / 2, (sh - dh) / 2, dw, dh);
      let px: Uint8ClampedArray;
      try {
        px = pctx.getImageData(0, 0, sw, sh).data;
      } catch {
        setBroken(true);
        return;
      }

      const grade = (v: number) => {
        const g = Math.min(1, Math.max(0, (v / 255 - 0.5) * contrast + 0.5));
        return invert ? 1 - g : g;
      };
      const lumAt = (x: number, y: number) => {
        const sx = Math.min(sw - 1, Math.max(0, Math.floor((x / W) * sw)));
        const sy = Math.min(sh - 1, Math.max(0, Math.floor((y / H) * sh)));
        const i = (sy * sw + sx) * 4;
        return (
          0.299 * grade(px[i]) + 0.587 * grade(px[i + 1]) + 0.114 * grade(px[i + 2])
        );
      };

      // Rotated grid. Shader space has y up; screen space has y down.
      const a = (angle * Math.PI) / 180;
      const c = Math.cos(a);
      const sn = Math.sin(a);
      const toGrid = (x: number, y: number) => {
        const stx = x / cell;
        const sty = (H - y) / cell;
        return [c * stx + sn * sty, -sn * stx + c * sty];
      };
      const corners = [toGrid(0, 0), toGrid(W, 0), toGrid(0, H), toGrid(W, H)];
      const minI = Math.floor(Math.min(...corners.map((p) => p[0]))) - 1;
      const maxI = Math.ceil(Math.max(...corners.map((p) => p[0]))) + 1;
      const minJ = Math.floor(Math.min(...corners.map((p) => p[1]))) - 1;
      const maxJ = Math.ceil(Math.max(...corners.map((p) => p[1]))) + 1;

      // Screen-space unit vectors of the grid axes (one cell long)
      const ux = c * cell;
      const uy = -sn * cell;
      const nx = -sn * cell;
      const ny = -c * cell;

      ctx.fillStyle = paperColor;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = inkColor;
      ctx.beginPath();
      for (let i = minI; i <= maxI; i++) {
        for (let j = minJ; j <= maxJ; j++) {
          const gx = i + 0.5;
          const gy = j + 0.5;
          const x = (c * gx - sn * gy) * cell;
          const y = H - (sn * gx + c * gy) * cell;
          if (x < -cell || x > W + cell || y < -cell || y > H + cell) continue;
          const ink = 1 - lumAt(x, y);
          // 0.69 (shader: 0.72) offsets canvas's hard-edged fills, which
          // read heavier than the shader's anti-aliased lines
          const r = Math.sqrt(Math.max(0, ink)) * 0.69 * dotSize;
          if (r < 0.02) continue;
          if (shape === "line") {
            // Segment along the grid's x axis, 2r cells thick
            const ax = ux * 0.51;
            const ay = uy * 0.51;
            const bx = nx * r;
            const by = ny * r;
            ctx.moveTo(x - ax - bx, y - ay - by);
            ctx.lineTo(x + ax - bx, y + ay - by);
            ctx.lineTo(x + ax + bx, y + ay + by);
            ctx.lineTo(x - ax + bx, y - ay + by);
            ctx.closePath();
          } else {
            ctx.moveTo(x + r * cell, y);
            ctx.arc(x, y, r * cell, 0, Math.PI * 2);
          }
        }
      }
      ctx.fill();
    };

    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    };

    img.onload = () => {
      ready = true;
      schedule();
    };
    img.onerror = () => setBroken(true);
    img.src = src;

    const ro = new ResizeObserver(schedule);
    ro.observe(container);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      img.onload = null;
      img.onerror = null;
    };
  }, [src, inkColor, paperColor, dotSize, dotDensity, angle, shape, contrast, invert]);

  // Hover lens: sharp artwork inside a soft circle that follows the pointer
  const lensOn = trigger !== "off";
  const moveLens = (e: React.PointerEvent<HTMLDivElement>) => {
    const lens = lensRef.current;
    const box = containerRef.current?.getBoundingClientRect();
    if (!lens || !box) return;
    const R = revealRadius * box.height;
    const band = R * (1 - Math.min(1, Math.max(0, edge))) * 0.45;
    lens.style.opacity = "1";
    lens.style.setProperty("--mx", `${e.clientX - box.left}px`);
    lens.style.setProperty("--my", `${e.clientY - box.top}px`);
    lens.style.setProperty("--r0", `${Math.max(0, R - band)}px`);
    lens.style.setProperty("--r1", `${R + band}px`);
  };
  const hideLens = () => {
    if (lensRef.current) lensRef.current.style.opacity = "0";
  };

  const lensMask =
    "radial-gradient(circle at var(--mx) var(--my), #000 var(--r0), transparent var(--r1))";

  return (
    <div
      ref={containerRef}
      onPointerMove={lensOn ? moveLens : undefined}
      onPointerLeave={lensOn ? hideLens : undefined}
      className={`relative w-full h-full overflow-hidden ${lensOn ? "cursor-crosshair" : ""} ${className}`.trim()}
      style={{ borderRadius, background: inkColor, ...style }}
    >
      {broken ? (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover grayscale"
        />
      ) : (
        <canvas ref={canvasRef} className="block h-full w-full" />
      )}
      {lensOn && !broken && (
        <img
          ref={lensRef}
          src={src}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300"
          style={{
            filter: `contrast(${contrast})${invert ? " invert(1)" : ""}`,
            maskImage: lensMask,
            WebkitMaskImage: lensMask,
          }}
        />
      )}
    </div>
  );
};

const HalftoneReveal = ({
  src = DEFAULT_SRC,
  inkColor = "#141414",
  paperColor = "#fff7e6",
  mode = "mono",
  dotSize = 1,
  dotDensity = 71,
  angle = 45,
  shape = "circle",
  contrast = 1.15,
  invert = false,
  revealRadius = 0.4,
  edge = 0.8,
  follow = 0.37,
  idleReveal = 0,
  trigger = "hover",
  borderRadius = "0px",
  className = "",
  style,
}: HalftoneRevealProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<Renderer | null>(null);
  const uniformsRef = useRef<Record<string, { value: unknown }> | null>(null);
  const rafRef = useRef<number | null>(null);
  const followRef = useRef<number>(follow);
  // Set whenever the frame must be redrawn even if the pointer is idle
  const dirtyRef = useRef(true);
  // Without WebGL (GPU off, blocklisted, strict privacy settings) show a
  // static CSS version instead of crashing
  const [fallback, setFallback] = useState(false);
  const mouseRef = useRef({
    x: 0.5,
    y: 0.5,
    sx: 0.5,
    sy: 0.5,
    active: 0,
    target: 0,
  });

  useEffect(() => {
    followRef.current = follow;
  }, [follow]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || fallback) return;

    const reduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    /*
     * Setup is staged so no single task blocks the main thread long enough
     * to drop frames while the preloader and hero intro are animating:
     *   1. the artwork downloads & decodes off-thread straight away, into a
     *      GPU-ready, pre-flipped ImageBitmap
     *   2. idle: create the GL context
     *   3. compile the shader in the background (KHR_parallel_shader_compile),
     *      polled once a frame; the GPU process caches the linked program, so
     *      ogl's own compile of the same source afterwards is near-instant
     *   4. idle: build the scene and start the render loop
     */
    let disposed = false;
    let renderer: Renderer | null = null;
    let teardown: (() => void) | null = null;
    const cancels: Array<() => void> = [];

    const whenIdle = (fn: () => void) => {
      if (typeof window.requestIdleCallback === "function") {
        const id = window.requestIdleCallback(fn, { timeout: 500 });
        cancels.push(() => window.cancelIdleCallback(id));
      } else {
        const id = window.setTimeout(fn, 32);
        cancels.push(() => window.clearTimeout(id));
      }
    };
    const nextFrame = (fn: () => void) => {
      const id = requestAnimationFrame(fn);
      cancels.push(() => cancelAnimationFrame(id));
    };

    // 1. Uploading a plain <img> makes texImage2D decode, flip and convert
    //    the pixels on the main thread (~50ms, ~150ms on a slow phone). An
    //    ImageBitmap arrives decoded & flipped, so the upload is a plain copy.
    type Artwork = { source: ImageBitmap | HTMLImageElement; flipY: boolean };
    const loadImg = () => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.src = src;
      return img.decode().then((): Artwork => ({ source: img, flipY: true }));
    };
    const imageReady: Promise<Artwork | null> = (
      typeof createImageBitmap === "function"
        ? fetch(src, { mode: "cors" })
            .then((res) => {
              if (!res.ok) throw new Error(`HTTP ${res.status}`);
              return res.blob();
            })
            .then((blob) =>
              createImageBitmap(blob, {
                imageOrientation: "flipY",
                premultiplyAlpha: "none",
              }),
            )
            .then((bitmap): Artwork => ({ source: bitmap, flipY: false }))
            .catch(loadImg)
        : loadImg()
    ).catch(() => null);

    const fragment = buildFragment(MODES[mode] ?? 0, SHAPES[shape] ?? 0);

    const build = (r: Renderer) => {
      const gl = r.gl;
      gl.clearColor(0, 0, 0, 1);
      gl.canvas.style.width = "100%";
      gl.canvas.style.height = "100%";
      gl.canvas.style.display = "block";
      container.appendChild(gl.canvas);

      const texture = new Texture(gl, { generateMipmaps: false });

      const uniforms = {
        tMap: { value: texture },
        iResolution: { value: [1, 1] },
        uImageSize: { value: [1, 1] },
        uMouse: { value: [0.5, 0.5] },
        uActivity: { value: 0 },
        uDotSize: { value: dotSize },
        uDensity: { value: dotDensity },
        uAngle: { value: angle },
        uInk: { value: hexToRgb(inkColor) },
        uPaper: { value: hexToRgb(paperColor) },
        uContrast: { value: contrast },
        uInvert: { value: invert ? 1 : 0 },
        uRevealRadius: { value: revealRadius },
        uEdge: { value: edge },
        uIdleReveal: { value: idleReveal },
        uTrigger: { value: TRIGGERS[trigger] ?? 1 },
      };
      uniformsRef.current = uniforms;

      const program = new Program(gl, { vertex, fragment, uniforms });
      const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

      imageReady.then((art) => {
        if (disposed || !art) return;
        texture.flipY = art.flipY;
        // ogl's types omit ImageBitmap, but it is passed straight through to
        // texImage2D, which accepts one
        texture.image = art.source as HTMLImageElement;
        uniforms.uImageSize.value = [art.source.width, art.source.height];
        dirtyRef.current = true;
      });

      // Cached container rect (see the pointer handling below)
      let rect: DOMRect | null = null;
      const invalidateRect = () => {
        rect = null;
      };
      window.addEventListener("scroll", invalidateRect, { passive: true });

      const resize = () => {
        rect = null;
        const w = container.clientWidth || 1;
        const h = container.clientHeight || 1;
        r.setSize(w, h);
        uniforms.iResolution.value = [gl.canvas.width, gl.canvas.height];
        dirtyRef.current = true;
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(container);

      // Pointer events only record coordinates; they are converted once per
      // frame in the loop. The container's rect is cached and re-read only
      // after a scroll/resize: reading it every frame forced a layout each
      // time other hero content (e.g. the typing text) had changed.
      const pointer = { x: 0, y: 0, moved: false };
      const onMove = (e: PointerEvent) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.moved = true;
        mouseRef.current.target = reduced ? 0 : 1;
      };
      const onLeave = () => {
        mouseRef.current.target = 0;
      };
      container.addEventListener("pointermove", onMove, { passive: true });
      container.addEventListener("pointerenter", onMove, { passive: true });
      container.addEventListener("pointerleave", onLeave, { passive: true });

      let prev = performance.now();
      const loop = (now: number) => {
        rafRef.current = requestAnimationFrame(loop);
        const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
        prev = now;

        const m = mouseRef.current;
        if (pointer.moved) {
          pointer.moved = false;
          rect ??= container.getBoundingClientRect();
          m.x = (pointer.x - rect.left) / rect.width;
          m.y = 1 - (pointer.y - rect.top) / rect.height;
        }
        const a = 1 - Math.exp(-dt / Math.max(0.001, followRef.current));
        m.sx += (m.x - m.sx) * a;
        m.sy += (m.y - m.sy) * a;
        const ba = 1 - Math.exp(-dt / 0.18);
        m.active += (m.target - m.active) * ba;

        uniforms.uMouse.value[0] = m.sx;
        uniforms.uMouse.value[1] = m.sy;
        uniforms.uActivity.value = m.active;

        // Skip the GPU work entirely once the effect has settled (idle pointer)
        const settled =
          Math.abs(m.x - m.sx) < 1e-4 &&
          Math.abs(m.y - m.sy) < 1e-4 &&
          Math.abs(m.target - m.active) < 1e-3;
        if (settled && !dirtyRef.current) return;

        r.render({ scene: mesh });
        dirtyRef.current = false;
      };

      // Only run the loop while the hero is on screen and the tab is visible
      let onScreen = true;
      const start = () => {
        if (rafRef.current === null && onScreen && !document.hidden) {
          prev = performance.now();
          rafRef.current = requestAnimationFrame(loop);
        }
      };
      const stop = () => {
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      };
      const io = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) start();
        else stop();
      });
      io.observe(container);
      const onVisibility = () => (document.hidden ? stop() : start());
      document.addEventListener("visibilitychange", onVisibility);
      start();

      teardown = () => {
        stop();
        io.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        ro.disconnect();
        window.removeEventListener("scroll", invalidateRect);
        container.removeEventListener("pointermove", onMove);
        container.removeEventListener("pointerenter", onMove);
        container.removeEventListener("pointerleave", onLeave);
      };
    };

    // 2. Context creation. ogl throws when the browser refuses WebGL.
    whenIdle(() => {
      if (disposed) return;
      try {
        renderer = new Renderer({
          // Line density is tied to the canvas height, so above 1.5x the
          // extra pixels only sharpen edges while costing 1.8x the fill
          dpr: Math.min(window.devicePixelRatio || 1, 1.5),
          alpha: false,
          // Full-screen shader quad: MSAA adds GPU cost with no visible benefit
          antialias: false,
        });
        if (!renderer.gl) throw new Error("WebGL context unavailable");
      } catch {
        renderer = null;
        setFallback(true);
        return;
      }
      rendererRef.current = renderer;
      const r = renderer;
      const gl = r.gl;

      // 3. Background compile
      const ext = gl.getExtension("KHR_parallel_shader_compile");
      if (!ext) {
        whenIdle(() => !disposed && build(r));
        return;
      }
      const vs = gl.createShader(gl.VERTEX_SHADER);
      const fs = gl.createShader(gl.FRAGMENT_SHADER);
      const warm = gl.createProgram();
      if (!vs || !fs || !warm) {
        whenIdle(() => !disposed && build(r));
        return;
      }
      gl.shaderSource(vs, vertex);
      gl.shaderSource(fs, fragment);
      gl.compileShader(vs);
      gl.compileShader(fs);
      gl.attachShader(warm, vs);
      gl.attachShader(warm, fs);
      gl.linkProgram(warm);
      const poll = () => {
        if (disposed) return;
        if (!gl.getProgramParameter(warm, ext.COMPLETION_STATUS_KHR)) {
          nextFrame(poll);
          return;
        }
        // 4. Build once the compile has finished
        whenIdle(() => {
          if (disposed) return;
          build(r);
          gl.deleteProgram(warm);
          gl.deleteShader(vs);
          gl.deleteShader(fs);
        });
      };
      nextFrame(poll);
    });

    return () => {
      disposed = true;
      cancels.forEach((cancel) => cancel());
      imageReady.then((art) => {
        if (art?.source instanceof ImageBitmap) art.source.close();
      });
      teardown?.();
      if (renderer) {
        const gl = renderer.gl;
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        gl.canvas.parentNode?.removeChild(gl.canvas);
      }
      rendererRef.current = null;
      uniformsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, fallback, mode, shape]);

  useEffect(() => {
    const u = uniformsRef.current;
    if (!u) return;
    u.uDotSize.value = dotSize;
    u.uDensity.value = dotDensity;
    u.uAngle.value = angle;
    u.uInk.value = hexToRgb(inkColor);
    u.uPaper.value = hexToRgb(paperColor);
    u.uContrast.value = contrast;
    u.uInvert.value = invert ? 1 : 0;
    u.uRevealRadius.value = revealRadius;
    u.uEdge.value = edge;
    u.uIdleReveal.value = idleReveal;
    u.uTrigger.value = TRIGGERS[trigger] ?? 1;
    dirtyRef.current = true;
  }, [
    dotSize,
    dotDensity,
    angle,
    shape,
    inkColor,
    paperColor,
    mode,
    contrast,
    invert,
    revealRadius,
    edge,
    idleReveal,
    trigger,
  ]);

  // No WebGL: same halftone drawn with Canvas 2D
  if (fallback) {
    return (
      <HalftoneCanvas
        {...{ src, inkColor, paperColor, dotSize, dotDensity, angle, shape, contrast, invert, revealRadius, edge, trigger, borderRadius, className, style }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden touch-none cursor-crosshair ${className}`.trim()}
      style={{ borderRadius, ...style }}
    />
  );
};

export default HalftoneReveal;
