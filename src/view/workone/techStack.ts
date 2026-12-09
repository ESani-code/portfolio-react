import css from "../../assets/stickers/css3.webp";
import html from "../../assets/stickers/html5.webp";
import javascript from "../../assets/stickers/javascript.webp";
import nodejs from "../../assets/stickers/nodejs.webp";
import react from "../../assets/stickers/react.webp";
import tailwind from "../../assets/stickers/tailwindcss.webp";
import typescript from "../../assets/stickers/typescript.webp";
import vite from "../../assets/stickers/vitejs.webp";
import vscode from "../../assets/stickers/vscode.webp";

/**
 * Technologies shown as peelable stickers in the Developer tech stack.
 *
 * Sticker art lives in src/assets/stickers: each is the official logo
 * (Devicon, MIT) die-cut with a white border, as a transparent WebP. The
 * sticker's peelable shape comes from that transparency.
 *
 * `x` / `y` are the starting position as fractions of the board (0 = left /
 * top, 1 = right / bottom), laid out as a loose 3 x 3 grid so the stickers
 * look casually slapped on. `rotate` is the resting tilt in degrees and
 * `peel` the corner that lifts on hover (degrees, 0 = bottom edge).
 * `scale` evens out visual weight between wide and tall logos.
 */
export type Tech = {
  name: string;
  sticker: string;
  x: number;
  y: number;
  rotate: number;
  peel: number;
  /** Size tweak for unusually wide or tall logos (default 1). */
  scale?: number;
};

export const techStack: Tech[] = [
  { name: "HTML", sticker: html, x: 0.2, y: 0.22, rotate: -9, peel: 30 },
  { name: "CSS", sticker: css, x: 0.5, y: 0.19, rotate: 6, peel: -40 },
  {
    name: "JavaScript",
    sticker: javascript,
    x: 0.8,
    y: 0.23,
    rotate: -4,
    peel: 45,
  },
  {
    name: "TypeScript",
    sticker: typescript,
    x: 0.19,
    y: 0.52,
    rotate: 10,
    peel: -20,
  },
  { name: "React", sticker: react, x: 0.5, y: 0.51, rotate: 8, peel: 60 },
  {
    name: "Tailwind CSS",
    sticker: tailwind,
    x: 0.81,
    y: 0.5,
    rotate: -7,
    peel: -55,
    scale: 1.15,
  },
  {
    name: "Node.js",
    sticker: nodejs,
    x: 0.2,
    y: 0.8,
    rotate: 5,
    peel: 15,
    scale: 1.3,
  },
  { name: "Vite", sticker: vite, x: 0.5, y: 0.81, rotate: -11, peel: 35 },
  { name: "VS Code", sticker: vscode, x: 0.8, y: 0.79, rotate: -8, peel: 25 },
];
