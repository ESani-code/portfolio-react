import type { Mode } from "./coinPose";

/** Colours of the switch screen, by the mode being switched to. */
export type SwitchPalette = {
  /** Screen background. */
  background: string;
  /** Grid, labels and type. */
  ink: string;
  /** The coin's metal. */
  coin: string;
  /** Artwork on the coin's faces. */
  engraving: string;
  /** The rim's ridges: [groove, ridge]. */
  rim: [string, string];
};

const RED = "#ff2340";
const BLACK = "#0a0a0a";

/**
 * To creative: the preloader's look, black ink on red. To developer: the
 * inverse, red on black.
 */
export const PALETTES: Record<Mode, SwitchPalette> = {
  creative: {
    background: RED,
    ink: BLACK,
    coin: BLACK,
    engraving: RED,
    rim: ["#050505", "#2a2a2a"],
  },
  developer: {
    background: "#070707",
    ink: RED,
    coin: RED,
    engraving: BLACK,
    rim: ["#a3122a", "#ff5a6e"],
  },
};
