import { supportsWebGL } from "../../lib/webgl";
import type { CoinScene, FaceImages } from "./coinScene";
import type { Mode } from "./coinPose";
import { faceMarkup, svgImage } from "./faceMarkup";
import { PALETTES } from "./palette";

let scene: CoinScene | null = null;
let preparing: Promise<void> | null = null;

/** The WebGL coin, if it's built and healthy; otherwise use the CSS coin. */
export const readyCoinScene = () => (scene && !scene.lost ? scene : null);

/**
 * Builds the WebGL coin in the background: loads three.js (its own chunk),
 * draws the faces and compiles the shaders. Safe to call more than once.
 * Does nothing without WebGL, leaving the CSS coin in charge.
 */
export const prepareCoinScene = () => {
  preparing ??= (async () => {
    if (!supportsWebGL()) return;
    const modes: Mode[] = ["creative", "developer"];
    const facesFor = async (destination: Mode): Promise<FaceImages> => {
      const [creative, developer] = await Promise.all(
        modes.map((face) => svgImage(faceMarkup(face, PALETTES[destination]))),
      );
      return { creative, developer };
    };
    const [{ CoinScene }, creative, developer] = await Promise.all([
      import("./coinScene"),
      facesFor("creative"),
      facesFor("developer"),
    ]);
    const built = new CoinScene({ creative, developer });
    built.warmUp();
    scene = built;
  })().catch(() => {
    // Leave the CSS coin in charge
  });
  return preparing;
};
