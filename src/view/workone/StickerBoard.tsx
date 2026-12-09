import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import ErrorBoundary from "../../components/ErrorBoundary";
import StickerPeel from "../../components/StickerPeel";
import { cn } from "../../lib/utils";
import { techStack, type Tech } from "./techStack";

/*
 * Sticker board for the Developer tech stack: every technology is a
 * peelable, draggable, throwable sticker (React Bits StickerPeel).
 *
 * Containment: StickerPeel confines each sticker to its parent element, so
 * the board is that parent. `overflow-hidden` clips the shadow padding
 * around each canvas and `isolate` keeps the stickers' ever-increasing
 * z-index (raised on every grab) from ever stacking above other sections.
 *
 * Cost: each sticker is its own WebGL2 canvas, so they only mount once the
 * board is about to scroll into view, and they only render while moving.
 * Without WebGL2 (or if a sticker fails) the board shows the same stickers
 * as static images instead.
 */

/** Sticker width as a share of the board width, clamped in px. */
const STICKER_SCALE = 0.11;
const STICKER_MIN = 64;
const STICKER_MAX = 128;

let webgl2: boolean | undefined;
/** Whether the browser can create a WebGL2 context (cached). */
const supportsWebGL2 = () => {
  if (webgl2 === undefined) {
    try {
      webgl2 = !!document.createElement("canvas").getContext("webgl2");
    } catch {
      webgl2 = false;
    }
  }
  return webgl2;
};

type Size = { width: number; height: number };

/** Tracks an element's content size. */
const useElementSize = (ref: React.RefObject<HTMLElement | null>) => {
  const [size, setSize] = useState<Size | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize((prev) =>
        prev?.width === width && prev?.height === height
          ? prev
          : { width, height },
      );
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return size;
};

/** Starting offset from the board centre, which StickerPeel expects. */
const offsetFor = (tech: Tech, board: Size) => ({
  x: (tech.x - 0.5) * board.width,
  y: (tech.y - 0.5) * board.height,
});

/** Non-interactive stand-in: same layout, plain images. */
const StaticStickers = ({ width }: { width: number }) => (
  <>
    {techStack.map((tech) => (
      <img
        key={tech.name}
        src={tech.sticker}
        alt=""
        draggable={false}
        className="absolute h-auto -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_6px_10px_rgb(0_0_0/0.45)]"
        style={{
          left: `${tech.x * 100}%`,
          top: `${tech.y * 100}%`,
          width: Math.round(width * (tech.scale ?? 1)),
          rotate: `${tech.rotate}deg`,
        }}
      />
    ))}
  </>
);

const StickerBoard = ({ className }: { className?: string }) => {
  const boardRef = useRef<HTMLDivElement>(null);
  const size = useElementSize(boardRef);
  // Mount a little before the board is visible; stay mounted afterwards
  const near = useInView(boardRef, { once: true, margin: "300px 0px" });

  const width = size
    ? Math.round(
        Math.min(
          STICKER_MAX,
          Math.max(STICKER_MIN, size.width * STICKER_SCALE),
        ),
      )
    : 0;
  const ready = near && size !== null && size.width > 0;
  const fallback = <StaticStickers width={width} />;

  return (
    <div
      ref={boardRef}
      className={cn(
        "relative isolate overflow-hidden rounded-2xl border border-white/10",
        // Faint dot grid, like a cutting mat
        "bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] bg-size-[22px_22px]",
        className,
      )}
    >
      {/* Screen readers get the list; the stickers themselves are visual */}
      <ul className="sr-only">
        {techStack.map((tech) => (
          <li key={tech.name}>{tech.name}</li>
        ))}
      </ul>

      <p
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-5 font-mono text-[11px] uppercase tracking-[0.25em] text-white/35"
      >
        <span className="text-accent-color">&gt;</span> peel · drag · throw
      </p>

      {ready &&
        (supportsWebGL2() ? (
          <ErrorBoundary name="StickerBoard" fallback={fallback}>
            {techStack.map((tech) => (
              <StickerPeel
                key={tech.name}
                imageSrc={tech.sticker}
                width={Math.round(width * (tech.scale ?? 1))}
                rotate={tech.rotate}
                peelDirection={tech.peel}
                initialPosition={offsetFor(tech, size)}
                peelBackHoverPct={22}
                peelBackActivePct={40}
                curlRadius={Math.round(width / 10)}
                backColor="#e4e4e7"
                lightingIntensity={0.45}
                shadowIntensity={0.7}
              />
            ))}
          </ErrorBoundary>
        ) : (
          fallback
        ))}
    </div>
  );
};

export default StickerBoard;
