import { useMemo, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";

export type CurtainPalette = {
  /** Main block colour. */
  base: string;
  /** Colours sprinkled through the grid for texture. */
  accents: string[];
};

export type CurtainOrigin = { x: number; y: number };

type BlockCurtainProps = {
  show: boolean;
  palette: CurtainPalette;
  /** Viewport point the block wave ripples out from. Defaults to bottom centre (the mode toggle). */
  origin?: CurtainOrigin;
  /** Content shown in the middle once the screen is covered. */
  children?: ReactNode;
  /** Optional key so the grid re-randomises per transition. */
  seed?: number;
};

/** Time (ms) from `show=true` until every block fully covers the screen. */
export const CURTAIN_COVER_MS = 850;

const BLOCK_DURATION = 0.38;
const WAVE_SPREAD = 0.42;
const EASE = [0.76, 0, 0.24, 1] as const;

type BlockTiming = { delay: number };

const blockVariants: Variants = {
  hidden: { scale: 0, borderRadius: "50%" },
  shown: ({ delay }: BlockTiming) => ({
    scale: 1,
    borderRadius: "0%",
    transition: { delay, duration: BLOCK_DURATION, ease: EASE },
  }),
  exit: ({ delay }: BlockTiming) => ({
    scale: 0,
    borderRadius: "50%",
    transition: { delay, duration: BLOCK_DURATION, ease: EASE },
  }),
};

const contentVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown: {
    opacity: 1,
    y: 0,
    transition: { delay: 0.35, duration: 0.4, ease: "easeOut" },
  },
  exit: { opacity: 0, y: -16, transition: { duration: 0.2, ease: "easeIn" } },
};

/** Cheap deterministic pseudo-random so a grid stays stable for its lifetime. */
const rand = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/** Picks a cell size that keeps the block count low on phones and reasonable on desktops. */
const cellSizeFor = (w: number) => (w < 640 ? 72 : w < 1024 ? 100 : 136);

const BlockCurtain = ({
  show,
  palette,
  origin,
  children,
  seed = 0,
}: BlockCurtainProps) => {
  const reduce = useReducedMotion();

  const grid = useMemo(() => {
    if (typeof window === "undefined") return null;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cell = cellSizeFor(w);
    const cols = Math.ceil(w / cell);
    const rows = Math.ceil(h / cell);
    const o = origin ?? { x: w / 2, y: h - 40 };

    // Distance to the furthest corner normalises the wave delay to 0..1
    const maxDist = Math.max(
      Math.hypot(o.x, o.y),
      Math.hypot(w - o.x, o.y),
      Math.hypot(o.x, h - o.y),
      Math.hypot(w - o.x, h - o.y),
    );

    const blocks = Array.from({ length: cols * rows }, (_, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = (col + 0.5) * (w / cols);
      const cy = (row + 0.5) * (h / rows);
      const d = Math.hypot(cx - o.x, cy - o.y) / maxDist;
      const r = rand(i + seed * 97);
      // Keep the centre plain so the logo & label stay legible
      const inCentre =
        Math.abs(cx - w / 2) < w * 0.32 && Math.abs(cy - h / 2) < h * 0.3;
      const accent =
        palette.accents.length > 0 && !inCentre && r < 0.16
          ? palette.accents[Math.floor(rand(i * 7 + seed) * palette.accents.length)]
          : palette.base;
      return { delay: d * WAVE_SPREAD + r * 0.06, color: accent };
    });

    return { cols, rows, blocks };
    // Re-compute the grid for each new transition (seed changes per transition)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed, palette]);

  return (
    <AnimatePresence>
      {show && grid && (
        <motion.div
          key={`curtain-${seed}`}
          className="fixed inset-0 z-9999 pointer-events-auto"
          initial="hidden"
          animate="shown"
          exit="exit"
          aria-hidden={!children}
          role="status"
        >
          {reduce ? (
            <motion.div
              className="absolute inset-0"
              style={{ background: palette.base }}
              variants={{
                hidden: { opacity: 0 },
                shown: { opacity: 1, transition: { duration: 0.25 } },
                exit: { opacity: 0, transition: { duration: 0.25 } },
              }}
            />
          ) : (
            <div
              className="absolute inset-0 grid"
              style={{
                gridTemplateColumns: `repeat(${grid.cols}, 1fr)`,
                gridTemplateRows: `repeat(${grid.rows}, 1fr)`,
              }}
            >
              {grid.blocks.map((b, i) => (
                <motion.div
                  key={i}
                  custom={b}
                  variants={blockVariants}
                  // Slight overscan hides sub-pixel seams between blocks
                  className="-m-px will-change-transform"
                  style={{ background: b.color }}
                />
              ))}
            </div>
          )}

          {children && (
            <motion.div
              variants={contentVariants}
              className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-6 text-center pointer-events-none"
            >
              {children}
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default BlockCurtain;
