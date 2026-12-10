import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTheme } from "../../context/ThemeContext";
import ScrambleText from "../ScrambleText";
import Backdrop from "./Backdrop";
import Coin from "./Coin";
import { prepareCoinScene } from "./coinLoader";
import type { Mode } from "./coinPose";
import { PALETTES } from "./palette";
import { REDUCED_TIMELINE, TIMELINE } from "./timeline";
import "../../styles/ModeSwitch.css";

/** The preloader's ease, for the panel's entrance and exit. */
const EASE = [0.76, 0, 0.24, 1] as const;
/** Build the WebGL coin once the page (and its preloader) have settled. */
const PREPARE_AFTER_MS = 7000;

const LABELS: Record<Mode, { name: string; glyphs: string }> = {
  creative: { name: "Creative", glyphs: "▲■●◆✦✶▪◢◣" },
  developer: { name: "Developer", glyphs: "01{}<>/;=_#$" },
};

type SwitchScreenProps = { to: Mode; reduced: boolean };

/** The full-screen toss, from the current mode to `to`. */
const SwitchScreen = ({ to, reduced }: SwitchScreenProps) => {
  const from: Mode = to === "creative" ? "developer" : "creative";
  const palette = PALETTES[to];
  const { cover, label, lift } = TIMELINE;
  const exitDuration = reduced ? REDUCED_TIMELINE.lift.duration : lift.duration;

  return (
    <motion.div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-9999 overflow-hidden"
      style={{ background: palette.background, color: palette.ink }}
      initial={reduced ? { opacity: 0 } : { y: "100%" }}
      animate={reduced ? { opacity: 1 } : { y: "0%" }}
      exit={
        reduced
          ? { opacity: 0, transition: { duration: exitDuration } }
          : { y: "-100%", transition: { duration: exitDuration, ease: EASE } }
      }
      transition={{ duration: reduced ? 0.3 : cover.duration, ease: EASE }}
    >
      <span className="sr-only">Switching to {LABELS[to].name} mode</span>
      <Backdrop />

      <p className="absolute inset-x-0 top-5 text-center font-mono text-[10px] font-bold uppercase tracking-[0.25em] md:top-8 md:text-xs">
        Mode switch
      </p>

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-[clamp(2rem,7vh,4.5rem)] pt-[4vh]">
        <Coin from={from} to={to} reduced={reduced} />

        <div className="flex flex-col items-center gap-1 text-center">
          <ScrambleText
            text={LABELS[to].name.toUpperCase()}
            glyphs={LABELS[to].glyphs}
            delay={reduced ? 0 : label.start}
            duration={label.duration}
            className="min-h-[0.85em] font-display text-[clamp(2.75rem,min(14vw,11vh),8rem)] leading-[0.85]"
          />
          <motion.span
            className="font-mono text-[11px] font-bold uppercase tracking-[0.4em] md:text-xs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              delay: reduced ? 0 : label.start + 0.3,
              duration: 0.4,
            }}
          >
            mode
          </motion.span>
        </div>
      </div>
    </motion.div>
  );
};

/**
 * Mode switch transition: a coin with the creative icon on one face and
 * the developer icon on the other is tossed, and lands on the mode being
 * switched to. Rendered with three.js where WebGL is available (built in
 * the background ahead of the first switch), in CSS 3D otherwise.
 */
const ModeSwitch = () => {
  const { isTransitioning, nextTheme } = useTheme();
  const reduced = !!useReducedMotion();

  useEffect(() => {
    let idle = 0;
    const timer = window.setTimeout(() => {
      idle = window.requestIdleCallback
        ? window.requestIdleCallback(() => void prepareCoinScene(), {
            timeout: 3000,
          })
        : window.setTimeout(() => void prepareCoinScene(), 0);
    }, PREPARE_AFTER_MS);
    return () => {
      window.clearTimeout(timer);
      if (idle && window.cancelIdleCallback) window.cancelIdleCallback(idle);
    };
  }, []);

  return (
    <AnimatePresence>
      {isTransitioning && (
        <SwitchScreen key={nextTheme} to={nextTheme} reduced={reduced} />
      )}
    </AnimatePresence>
  );
};

export default ModeSwitch;
