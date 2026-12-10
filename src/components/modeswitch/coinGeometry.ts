/**
 * Shared proportions of the coin, used by both renderers. Lengths are in
 * coin diameters.
 */
export const COIN = {
  /** Edge thickness. */
  thickness: 0.09,
  /** Resting tilt, so the edge shows even when it lies still (anime.js). */
  tiltX: 14,
  tiltY: -22,
  /** Slices that make up the CSS coin's rim. */
  edgeSlices: 40,
} as const;

/** Rotations of the CSS rim's slices, evenly round the circle. */
export const EDGE_SLICES = Array.from(
  { length: COIN.edgeSlices },
  (_, i) => (360 / COIN.edgeSlices) * i,
);

/** Length of one rim slice (a little long, so neighbours overlap). */
export const EDGE_SLICE_LENGTH = (Math.PI / COIN.edgeSlices) * 1.08;
