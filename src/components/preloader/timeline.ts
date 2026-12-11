/*
 * The preloader's choreography, in seconds from mount. Everything is
 * scheduled up front (no per-frame React state), so the whole sequence
 * runs on the compositor / animation engine and stays smooth.
 *
 *   0.0  the banks (pathway) slide in, the headline emerges
 *   0.5  the mode icons rise onto the banks
 *   0.9  the piers are laid, brick course by brick course
 *   2.4  deck slices are lowered from both ends
 *   3.5  the headline fades out
 *   3.9  the bridge closes; the railing pops, the logo takes the headline's place
 *   5.1  the panel lifts away, gone by 6.0
 */
export const TIMELINE = {
  pathway: { start: 0, duration: 0.8 },
  icons: { start: 0.5, duration: 0.6 },
  headlineIn: { start: 0.1, duration: 0.9 },
  bricks: { start: 0.9, end: 2.45, duration: 0.4 },
  deck: { start: 2.4, gap: 0.18, duration: 0.55 },
  headlineOut: { start: 3.5, duration: 0.4 },
  complete: 3.9,
  logo: { start: 3.95, draw: 0.8 },
  outro: { start: 5.1, duration: 0.9 },
  /** Never hold the site longer than this, even if loading stalls. */
  maxOutroStart: 7,
} as const;
