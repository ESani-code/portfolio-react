import { motion } from "motion/react";
import { useTheme } from "../context/ThemeContext";
import BlockCurtain, { type CurtainPalette } from "./BlockCurtain";
import LogoMark from "./LogoMark";
import ScrambleText from "./ScrambleText";

/** Visual identity of each mode's curtain. */
const MODE_STYLES = {
  creative: {
    palette: { base: "#ff2340", accents: ["#070707", "#ff7a7a"] },
    ink: "#070707",
    label: "CREATIVE",
    glyphs: "▲■●◆✦✶▪◢◣",
    caption: "mixing colours & keyframes",
  },
  developer: {
    palette: { base: "#070707", accents: ["#ff2340", "#394cff"] },
    ink: "#ff2340",
    label: "DEVELOPER",
    glyphs: "01{}<>/;=_#$",
    caption: "compiling components",
  },
} satisfies Record<
  string,
  {
    palette: CurtainPalette;
    ink: string;
    label: string;
    glyphs: string;
    caption: string;
  }
>;

/**
 * Mode switch transition: a wave of blocks ripples out from the mode toggle,
 * the logo draws itself and the new mode's name decodes, then the wave
 * recedes to reveal the swapped content.
 */
const Transistion = () => {
  const { isTransitioning, nextTheme } = useTheme();
  const mode = MODE_STYLES[nextTheme];
  const isDev = nextTheme === "developer";

  return (
    <BlockCurtain
      show={isTransitioning}
      palette={mode.palette}
      seed={isDev ? 1 : 2}
    >
      <LogoMark size={96} color={mode.ink} delay={0.35} drawDuration={0.7} />

      <div className="flex flex-col items-center gap-3">
        <span
          className="font-mono text-xs md:text-sm tracking-[0.3em] uppercase"
          style={{ color: isDev ? "#f0f0f0" : "#070707", opacity: 0.7 }}
        >
          {isDev ? "> switching to" : "— switching to —"}
        </span>

        <ScrambleText
          text={mode.label}
          glyphs={mode.glyphs}
          delay={0.45}
          duration={0.8}
          className={`font-display leading-none text-[clamp(4rem,16vw,11rem)] ${
            isDev ? "text-[#f0f0f0]" : "text-[#070707]"
          }`}
        />

        <span
          className="font-display text-xl md:text-2xl uppercase tracking-widest"
          style={{ color: isDev ? "#f0f0f0" : "#070707" }}
        >
          mode
        </span>
      </div>

      {/* Loading bar + caption */}
      <div className="w-48 md:w-64 flex flex-col items-center gap-2">
        <div
          className="h-0.75 w-full overflow-hidden"
          style={{ background: isDev ? "#ffffff22" : "#07070733" }}
        >
          <motion.div
            className="h-full origin-left"
            style={{ background: mode.ink }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.4, duration: 1.2, ease: [0.65, 0, 0.35, 1] }}
          />
        </div>
        <span
          className="font-mono text-[11px] tracking-wider"
          style={{ color: isDev ? "#f0f0f0aa" : "#070707aa" }}
        >
          {mode.caption}
          <motion.span
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          >
            _
          </motion.span>
        </span>
      </div>
    </BlockCurtain>
  );
};

export default Transistion;
