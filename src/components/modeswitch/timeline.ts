/**
 * Every timing of the mode switch, in seconds from the moment the toggle is
 * pressed. ThemeContext reads SWAP and END from here, so the content swap
 * always happens while the screen is covered.
 *
 * The theme is swapped as soon as the screen is covered, so the new mode
 * mounts and plays its entrance behind the coin toss, and is settled by
 * the time the panel lifts. Re-rendering the whole site is the heaviest
 * moment of the switch, so it happens while the coin is still resting,
 * just before the toss.
 */
export const TIMELINE = {
  /** Panel slides up over the page. */
  cover: { start: 0, duration: 0.5 },
  /** Coin pops in, resting on the current mode's face. */
  appear: { start: 0.2, duration: 0.35 },
  /** Tossed: rises toward the viewer, spinning. */
  toss: { start: 0.7, duration: 0.9 },
  /** Lands and wobbles flat. */
  settle: { start: 1.6, duration: 0.35 },
  /** The destination's name decodes under the coin. */
  label: { start: 1.6, duration: 0.6 },
  /** Content swaps underneath, the moment the screen is covered. */
  swap: 0.55,
  /** Panel lifts off the new mode. */
  lift: { start: 2.35, duration: 0.5 },
} as const;

/** Reduced motion: no toss, a short fade with the coin already landed. */
export const REDUCED_TIMELINE = {
  swap: 0.35,
  lift: { start: 1, duration: 0.3 },
} as const;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** When ThemeContext swaps the theme and ends the transition (ms). */
export const switchTimings = () => {
  const t = prefersReducedMotion() ? REDUCED_TIMELINE : TIMELINE;
  return { swapMs: t.swap * 1000, endMs: t.lift.start * 1000 };
};
