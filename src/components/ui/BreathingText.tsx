import type { CSSProperties } from "react";
import { cn } from "../../lib/utils";
import "../../styles/BreathingText.css";

/*
 * BreathingText: letters rise in once, then a small jump travels through
 * them in a slow wave and rests, so the text looks like it is breathing.
 *
 * Pure CSS transforms (compositor-only, no JS per frame). Words never break
 * mid-word. Screen readers get the plain text; the letter spans are hidden.
 */

type BreathingTextProps = {
  text: string;
  className?: string;
  /** One full breath (wave + rest), in seconds. */
  period?: number;
  /** Delay between neighbouring letters in the wave, in seconds. */
  stagger?: number;
};

const BreathingText = ({
  text,
  className,
  period = 3.2,
  stagger = 0.08,
}: BreathingTextProps) => {
  let index = 0; // letter position across words, for the wave delay

  return (
    <span
      className={cn("breathing-text", className)}
      style={{ "--breath-period": `${period}s` } as CSSProperties}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, w) => (
          <span key={w} className="breathing-text__word">
            {[...word].map((char) => {
              const i = index++;
              return (
                <span
                  key={i}
                  className="breathing-text__in"
                  style={{ animationDelay: `${i * 0.04}s` }}
                >
                  <span
                    className="breathing-text__char"
                    style={{ animationDelay: `${1 + i * stagger}s` }}
                  >
                    {char}
                  </span>
                </span>
              );
            })}
          </span>
        ))}
      </span>
    </span>
  );
};

export default BreathingText;
