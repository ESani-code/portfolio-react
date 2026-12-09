import { useEffect, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import LogoMark from "./LogoMark";

interface PreloaderProps {
  /** Minimum time (ms) the intro plays, so the logo can finish drawing. */
  minDuration?: number;
  /** Fail-safe (ms): never block the site longer than this. */
  maxDuration?: number;
  onComplete?: () => void; // Callback when the preloader finishes exiting
}

type Phase = "intro" | "outro" | "done";

const COLUMNS = 5;
const EASE = [0.76, 0, 0.24, 1] as const;
const WORDS = ["Designer.", "Animator.", "Developer."];

/**
 * Two-act preloader.
 * Intro: the logo draws itself, the roles reveal one by one and the counter
 * follows real page + font loading.
 * Outro: the content lifts away, then black and red columns wipe upwards to
 * reveal the site.
 */
const Preloader = ({
  minDuration = 2400,
  maxDuration = 6000,
  onComplete,
}: PreloaderProps) => {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("intro");
  const progress = useMotionValue(0);
  const counter = useTransform(progress, (v) =>
    String(Math.round(v)).padStart(3, "0"),
  );

  // Intro: drive the counter from real loading signals
  useEffect(() => {
    document.body.style.overflow = "hidden";
    let cancelled = false;

    // Creep toward 85% while waiting so the counter always feels alive
    const creep = animate(progress, 85, {
      duration: minDuration / 1000,
      ease: [0.22, 1, 0.36, 1],
    });

    let finished = false;
    const finish = () => {
      if (finished || cancelled) return;
      finished = true;
      creep.stop();
      animate(progress, 100, {
        duration: 0.45,
        ease: "easeOut",
        onComplete: () => !cancelled && setPhase("outro"),
      });
    };

    const pageReady = new Promise<void>((resolve) => {
      if (document.readyState === "complete") resolve();
      else window.addEventListener("load", () => resolve(), { once: true });
    });
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    const minWait = new Promise((r) => setTimeout(r, minDuration));

    Promise.all([pageReady, fontsReady, minWait]).then(finish);
    const failSafe = setTimeout(finish, maxDuration);

    return () => {
      cancelled = true;
      creep.stop();
      clearTimeout(failSafe);
      document.body.style.overflow = "";
    };
  }, [minDuration, maxDuration, progress]);

  // Release scroll & notify once the outro has fully played
  useEffect(() => {
    if (phase !== "done") return;
    document.body.style.overflow = "";
    onComplete?.();
  }, [phase, onComplete]);

  if (phase === "done") return null;

  const outro = phase === "outro";
  const columnTransition = (base: number, i: number) => ({
    delay: reduce ? 0 : base + i * 0.07,
    duration: reduce ? 0.2 : 0.7,
    ease: EASE,
  });

  return (
    <div
      className="fixed inset-0 z-9999 overflow-hidden text-white"
      role="status"
      aria-live="polite"
      aria-busy={!outro}
    >
      <span className="sr-only">Loading portfolio…</span>

      {/* Back layer: accent columns, revealed after the black ones lift */}
      <div className="absolute inset-0 flex">
        {Array.from({ length: COLUMNS }, (_, i) => (
          <motion.div
            key={`accent-${i}`}
            className="h-full flex-1 -mx-px bg-accent-color"
            animate={{ y: outro ? "-100%" : "0%" }}
            transition={columnTransition(0.55, i)}
            onAnimationComplete={
              outro && i === COLUMNS - 1 ? () => setPhase("done") : undefined
            }
          />
        ))}
      </div>

      {/* Front layer: black columns */}
      <div className="absolute inset-0 flex">
        {Array.from({ length: COLUMNS }, (_, i) => (
          <motion.div
            key={`ink-${i}`}
            className="h-full flex-1 -mx-px bg-[#070707]"
            animate={{ y: outro ? "-100%" : "0%" }}
            transition={columnTransition(0.3, i)}
          />
        ))}
      </div>

      {/* Content */}
      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center gap-8 px-6"
        animate={outro ? { opacity: 0, y: -60 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeIn" }}
      >
        <LogoMark size={150} delay={0.2} drawDuration={1.1} />

        {/* Roles reveal one after another (plays once, no loop) */}
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 font-display text-2xl sm:text-3xl md:text-4xl uppercase tracking-wide">
          {WORDS.map((word, i) => (
            <span key={word} className="overflow-hidden inline-flex">
              <motion.span
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{
                  delay: 1 + i * 0.3,
                  duration: 0.6,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={i === WORDS.length - 1 ? "text-accent-color" : ""}
              >
                {word}
              </motion.span>
            </span>
          ))}
        </div>

        {/* Footer row: credit + live counter */}
        <div className="absolute bottom-6 md:bottom-10 inset-x-6 md:inset-x-10 flex items-end justify-between">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="font-mono text-[10px] md:text-xs uppercase tracking-[0.25em] leading-relaxed"
          >
            Emmanuel Sani
            <br />
            Portfolio ©{new Date().getFullYear()}
          </motion.p>

          <p className="font-display leading-none text-7xl md:text-9xl lg:text-[11rem] tabular-nums">
            <motion.span>{counter}</motion.span>
            <span className="text-accent-color text-2xl md:text-4xl align-top">
              %
            </span>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Preloader;
