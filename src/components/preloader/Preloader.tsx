import { useCallback, useEffect, useState, type CSSProperties } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { CodeXml, PenTool } from "lucide-react";
import LogoMark from "../LogoMark";
import BridgeScene from "./BridgeScene";
import Headline from "./Headline";
import ModeBeacon from "./ModeBeacon";
import { ANCHORS } from "./bridgeGeometry";
import { TIMELINE } from "./timeline";
import { whenPageReady } from "./pageReady";
import "../../styles/Preloader.css";

type PreloaderProps = {
  /** Called once the preloader has fully left the screen. */
  onComplete?: () => void;
};

type Phase = "playing" | "outro" | "done";

const INK = "#0a0a0a";
const EASE = [0.76, 0, 0.24, 1] as const;
const { complete, logo, outro } = TIMELINE;

/**
 * The intro, about 6 seconds: a bridge between the creative and developer
 * modes is built while the site loads. The banks slide in and the mode
 * icons rise onto them; "Bridging the gap." emerges and breathes; the
 * piers are laid brick by brick and the deck is lowered from both ends;
 * as it closes the headline gives way to the logo, then the red panel
 * lifts away. Esc or the Skip button jumps straight to the exit.
 *
 * The choreography lives in timeline.ts and is scheduled up front, so
 * nothing re-renders while it plays.
 */
const Preloader = ({ onComplete }: PreloaderProps) => {
  const reduce = useReducedMotion() ?? false;
  const [phase, setPhase] = useState<Phase>("playing");

  // Counter runs with the build: 0 at the start, 100 as the bridge closes
  const progress = useMotionValue(0);
  const counter = useTransform(progress, (v) =>
    String(Math.round(v)).padStart(3, "0"),
  );
  useEffect(() => {
    const run = animate(progress, 100, {
      duration: complete,
      ease: [0.45, 0, 0.55, 1],
    });
    return () => run.stop();
  }, [progress]);

  // Exit on schedule once the page is ready; never later than the cap
  useEffect(() => {
    let cancelled = false;
    const exit = () =>
      !cancelled && setPhase((p) => (p === "playing" ? "outro" : p));
    const onSchedule = new Promise((r) => setTimeout(r, outro.start * 1000));
    Promise.all([onSchedule, whenPageReady()]).then(exit);
    const cap = setTimeout(exit, TIMELINE.maxOutroStart * 1000);
    return () => {
      cancelled = true;
      clearTimeout(cap);
    };
  }, []);

  const skip = useCallback(
    () => setPhase((p) => (p === "playing" ? "outro" : p)),
    [],
  );

  // Esc skips; the page stays locked until the preloader has gone
  useEffect(() => {
    if (phase === "done") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skip();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [phase, skip]);

  useEffect(() => {
    if (phase === "done") onComplete?.();
  }, [phase, onComplete]);

  if (phase === "done") return null;
  const leaving = phase === "outro";

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-busy={!leaving}
      className="fixed inset-0 z-9999 overflow-hidden bg-accent-color"
      style={{ color: INK }}
      initial={false}
      animate={{ y: leaving ? "-100%" : "0%" }}
      transition={{ duration: reduce ? 0.3 : outro.duration, ease: EASE }}
      onAnimationComplete={() => leaving && setPhase("done")}
    >
      <span className="sr-only">Loading portfolio…</span>

      {/* Content drifts down as the panel lifts, for a little depth */}
      <motion.div
        className="absolute inset-0"
        animate={{ y: leaving && !reduce ? "35%" : "0%" }}
        transition={{ duration: outro.duration, ease: EASE }}
      >
        {/* The illustration: headline / logo slot above the bridge */}
        <div className="pointer-events-none absolute inset-x-0 top-[clamp(3.5rem,11vh,6.5rem)] bottom-[clamp(3.5rem,12vh,8rem)] flex flex-col items-center justify-center gap-[clamp(1rem,5vh,4rem)]">
          <div className="relative grid h-[clamp(4rem,min(34vw,24vh),13rem)] w-full shrink-0 place-items-center px-5">
            <Headline />

            {/* The logo takes the headline's place as the bridge closes */}
            <div
              className="pl-anim pl-fade-in absolute w-[clamp(4.5rem,min(18vw,20vh),11rem)]"
              style={
                {
                  "--delay": `${logo.start}s`,
                  "--dur": "0.5s",
                } as CSSProperties
              }
            >
              <LogoMark
                color={INK}
                delay={logo.start}
                drawDuration={logo.draw}
                className="h-auto w-full"
              />
            </div>
          </div>

          {/* A size container, so the scene's drops scale with it (cqw / cqh) */}
          <div className="relative aspect-[1360/300] w-[min(96vw,150vh,80rem)] shrink-0 [container-type:size]">
            <BridgeScene />
            <ModeBeacon
              label="Creative mode"
              Icon={PenTool}
              position={ANCHORS.left}
              order={0}
            />
            <ModeBeacon
              label="Developer mode"
              Icon={CodeXml}
              position={ANCHORS.right}
              order={1}
            />
          </div>
        </div>

        {/* Top bar */}
        <div className="absolute inset-x-5 top-5 z-10 flex items-start justify-between md:inset-x-10 md:top-8">
          <p className="pt-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] md:pt-2.5 md:text-xs md:tracking-[0.25em]">
            Portfolio ©{new Date().getFullYear()}
          </p>
          <button
            type="button"
            onClick={skip}
            className="flex shrink-0 items-center gap-2 rounded-full border-2 border-current px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.15em] md:px-4 md:text-[11px] md:tracking-[0.2em] transition-colors duration-300 hover:bg-[#0a0a0a] hover:text-accent-color focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0a0a0a]"
          >
            Skip intro
            <kbd className="hidden rounded border border-current px-1.5 py-px font-mono text-[9px] md:inline pointer-coarse:hidden">
              Esc
            </kbd>
          </button>
        </div>

        {/* Live counter */}
        <p className="absolute right-5 bottom-5 font-display text-[clamp(2.5rem,min(9vw,11vh),6.5rem)] leading-none tabular-nums md:right-10 md:bottom-8">
          <motion.span>{counter}</motion.span>
          <span className="align-top text-[0.35em]">%</span>
        </p>
      </motion.div>
    </motion.div>
  );
};

export default Preloader;
