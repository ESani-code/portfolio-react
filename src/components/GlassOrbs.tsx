import type { CSSProperties } from "react";
import { cn } from "../lib/utils";
import "../styles/GlassOrbs.css";

/*
 * GlassOrbs: softly glowing, slightly blurred glass spheres that drift in
 * place to add depth behind a section's content.
 *
 * Performance: each orb is a static gradient. Only the outer element moves
 * (a compositor-only transform); the blur sits on an inner element, so it is
 * rasterised once into that layer instead of being recomputed every frame.
 * No backdrop-filter is used. Animations pause under an ancestor with
 * [data-paused="true"] and stop entirely for prefers-reduced-motion.
 */

export type Orb = {
  /** Diameter, any CSS length (e.g. "clamp(120px, 14vw, 240px)"). */
  size: string;
  /** Centre position inside the container, as CSS lengths (usually %). */
  x: string;
  y: string;
  /** Tint; defaults to the site accent colour. */
  color?: string;
  /** Softness in px: larger reads as further out of focus. */
  blur?: number;
  /** Drift distance in px and loop length in seconds. */
  drift?: [number, number];
  duration?: number;
  delay?: number;
  /** Extra classes, e.g. "hidden md:block" to drop an orb on phones. */
  className?: string;
};

type GlassOrbsProps = {
  orbs: readonly Orb[];
  className?: string;
};

const GlassOrbs = ({ orbs, className }: GlassOrbsProps) => (
  <div
    aria-hidden="true"
    className={cn("pointer-events-none absolute inset-0", className)}
  >
    {orbs.map((orb, i) => (
      <span
        key={i}
        className={cn("glass-orb", orb.className)}
        style={
          {
            width: orb.size,
            left: orb.x,
            top: orb.y,
            "--orb-color": orb.color ?? "var(--accent-color)",
            "--orb-dx": `${orb.drift?.[0] ?? 0}px`,
            "--orb-dy": `${orb.drift?.[1] ?? -18}px`,
            animationDuration: `${orb.duration ?? 9}s`,
            animationDelay: `${orb.delay ?? 0}s`,
          } as CSSProperties
        }
      >
        <span
          className="glass-orb__body"
          style={{ filter: orb.blur ? `blur(${orb.blur}px)` : undefined }}
        />
      </span>
    ))}
  </div>
);

export default GlassOrbs;
