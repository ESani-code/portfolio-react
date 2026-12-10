import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import CoinFace from "./CoinFace";
import type { Mode } from "./coinPose";
import type { SwitchPalette } from "./palette";

/** <CoinFace> as standalone SVG markup, for rasterising into a texture. */
export const faceMarkup = (mode: Mode, palette: SwitchPalette) => {
  const host = document.createElement("div");
  const root = createRoot(host);
  flushSync(() => root.render(<CoinFace mode={mode} palette={palette} />));
  const markup = host.innerHTML;
  root.unmount();
  return markup;
};

/** Decodes SVG markup into an image the GPU can take. */
export const svgImage = (markup: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(
      new Blob([markup], { type: "image/svg+xml" }),
    );
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Coin face failed to decode"));
    };
    img.src = url;
  });
