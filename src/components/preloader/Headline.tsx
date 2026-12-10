import type { CSSProperties } from "react";
import { TIMELINE } from "./timeline";

const LINES = [
  { text: "Bridging", outline: false },
  { text: "the gap.", outline: true },
];

const { headlineIn, headlineOut } = TIMELINE;

/**
 * "Bridging the gap." Letters emerge from the centre outwards (each one
 * slides out from the middle as it fades in), the whole line breathes
 * while it's on screen, then it fades away as the bridge closes.
 * CSS transforms and opacity only, so it stays smooth on phones.
 */
const Headline = () => (
  <h2
    aria-label="Bridging the gap."
    className="pl-anim pl-out text-center font-display text-[clamp(2.25rem,min(19vw,12vh),7.5rem)] uppercase leading-[0.85] tracking-wide"
    style={
      {
        "--delay": `${headlineOut.start}s`,
        "--dur": `${headlineOut.duration}s`,
      } as CSSProperties
    }
  >
    <span aria-hidden="true" className="pl-breathe block">
      {LINES.map(({ text, outline }, line) => {
        const middle = (text.length - 1) / 2;
        return (
          <span
            key={text}
            className={
              outline
                ? "block text-transparent [-webkit-text-stroke:1.5px_#0a0a0a] md:[-webkit-text-stroke:2px_#0a0a0a]"
                : "block"
            }
          >
            {[...text].map((char, i) => {
              const fromCentre = i - middle;
              return (
                <span
                  key={i}
                  className="pl-anim pl-letter inline-block whitespace-pre"
                  style={
                    {
                      "--from": `${-fromCentre * 0.6}em`,
                      "--delay": `${headlineIn.start + line * 0.12 + Math.abs(fromCentre) * 0.035}s`,
                      "--dur": `${headlineIn.duration}s`,
                    } as CSSProperties
                  }
                >
                  {char}
                </span>
              );
            })}
          </span>
        );
      })}
    </span>
  </h2>
);

export default Headline;
