import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

type ScrambleTextProps = {
  text: string;
  /** Characters used while scrambling. */
  glyphs?: string;
  /** Seconds before the scramble starts. */
  delay?: number;
  /** Seconds for the whole string to resolve. */
  duration?: number;
  className?: string;
};

/**
 * Resolves `text` left-to-right out of random glyphs.
 * A single rAF loop with no per-letter elements, so it is cheap on phones.
 */
const ScrambleText = ({
  text,
  glyphs = "!<>-_\\/[]{}—=+*^?#",
  delay = 0,
  duration = 0.9,
  className = "",
}: ScrambleTextProps) => {
  const reduce = useReducedMotion();
  const [output, setOutput] = useState(reduce ? text : "");
  const frame = useRef(0);

  useEffect(() => {
    if (reduce) return;

    let start: number | null = null;
    const tick = (now: number) => {
      if (start === null) start = now + delay * 1000;
      const elapsed = Math.max(0, now - start) / 1000;
      const progress = Math.min(1, elapsed / duration);
      const resolved = Math.floor(progress * text.length);

      let next = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (i < resolved || ch === " ") next += ch;
        else if (now < start) next += "";
        else next += glyphs[Math.floor(Math.random() * glyphs.length)];
      }
      setOutput(next);

      if (progress < 1) frame.current = requestAnimationFrame(tick);
    };

    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [text, glyphs, delay, duration, reduce]);

  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{output || " "}</span>
    </span>
  );
};

export default ScrambleText;
