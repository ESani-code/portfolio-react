import { TIMELINE } from "./timeline";

export type Mode = "creative" | "developer";

/** Where the coin is and how it is turned, at one moment. */
export type CoinPose = {
  /** Height above its resting place, in coin diameters. */
  lift: number;
  /** Overall size (1 at rest; larger as it flies toward the viewer). */
  scale: number;
  /** Flattening on impact (1 = none). */
  squash: number;
  /** Flip about the coin's horizontal axis, degrees. */
  rotX: number;
  /** Tumble in the screen plane, degrees. */
  rotZ: number;
};

/** The front face shows creative, the back face developer. */
export const faceAngle = (mode: Mode) => (mode === "creative" ? 0 : 180);

/** Half-turns in the toss. Odd, so it always lands on the other face. */
const HALF_TURNS = 7;
/** How high the toss goes, in diameters. */
const TOSS_HEIGHT = 0.35;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOutBack = (x: number) => {
  const c = 1.7;
  return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2;
};
/** Spin slows a touch toward the catch, like a real toss losing energy. */
const easeSpin = (x: number) => 1 - (1 - x) ** 1.6;

/**
 * The coin's pose `t` seconds into the switch, from showing `from` to
 * landing on `to`. Pure, so the WebGL and CSS renderers move identically.
 */
export const coinPose = (t: number, from: Mode, to: Mode): CoinPose => {
  const { appear, toss, settle } = TIMELINE;
  const start = faceAngle(from);
  // Land on `to`: an odd number of half-turns from `from`
  const end =
    start + HALF_TURNS * 180 + (faceAngle(to) === faceAngle(from) ? 180 : 0);

  if (t < toss.start) {
    const p = clamp01((t - appear.start) / appear.duration);
    return {
      lift: 0,
      scale: 0.4 + 0.6 * easeOutBack(p),
      squash: 1,
      rotX: start,
      rotZ: 0,
    };
  }

  if (t < settle.start) {
    const p = (t - toss.start) / toss.duration;
    const arc = 4 * p * (1 - p);
    return {
      lift: TOSS_HEIGHT * arc,
      scale: 1 + 0.25 * arc,
      squash: 1,
      rotX: start + (end - start) * easeSpin(p),
      rotZ: 16 * Math.sin(Math.PI * p),
    };
  }

  // Landing: a small damped bounce and wobble, flattening on impact
  const p = clamp01((t - settle.start) / settle.duration);
  const decay = Math.exp(-5 * p);
  return {
    lift: 0.06 * Math.abs(Math.sin(2 * Math.PI * p)) * decay,
    scale: 1,
    squash: 1 - 0.07 * Math.sin(Math.PI * clamp01(p * 3)) * decay,
    rotX: end + 12 * Math.sin(3 * Math.PI * p) * decay * (p < 1 ? 1 : 0),
    rotZ: 0,
  };
};

/** The landed pose, for reduced motion. */
export const restingPose = (mode: Mode): CoinPose => ({
  lift: 0,
  scale: 1,
  squash: 1,
  rotX: faceAngle(mode),
  rotZ: 0,
});
