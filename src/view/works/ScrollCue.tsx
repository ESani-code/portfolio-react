import { useId, type MouseEvent } from "react";
import { motion, useReducedMotion } from "motion/react";

type ScrollCueProps = {
  /** Id of the element to scroll to. */
  target: string;
  /** Seconds to wait before appearing (to follow the page's own reveal). */
  delay?: number;
};

const LABEL = "Scroll down · Scroll down · ";

/**
 * A spinning "scroll down" badge: the words run round a circle while an
 * arrow bobs down through the middle. Clicking it glides to the target.
 */
const ScrollCue = ({ target, delay = 0 }: ScrollCueProps) => {
  const reduce = useReducedMotion();
  // useId can contain characters that break url(#…) references
  const pathId = `scroll-cue-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const scroll = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    document.getElementById(target)?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <motion.a
      href={`#${target}`}
      onClick={scroll}
      aria-label="Scroll down to the works"
      className="group relative grid size-28 shrink-0 place-items-center self-end overflow-hidden rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-color md:size-36"
      initial={{ opacity: 0, scale: 0.6, rotate: -90 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ delay, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* The words, running round the rim */}
      <motion.svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        className="absolute inset-0 size-full overflow-visible"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 14, ease: "linear", repeat: Infinity }}
      >
        <defs>
          <path
            id={pathId}
            d="M50,50 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0"
          />
        </defs>
        <text className="fill-current font-mono text-[10.2px] font-bold uppercase tracking-[0.18em]">
          <textPath href={`#${pathId}`}>{LABEL}</textPath>
        </text>
      </motion.svg>

      {/* The core: an accent disc that swells on hover, with a bobbing arrow */}
      <span className="relative grid size-12 place-items-center overflow-hidden rounded-full bg-accent-color text-white transition-transform duration-500 ease-out group-hover:scale-125 md:size-14">
        <motion.i
          className="bi bi-arrow-down text-xl md:text-2xl"
          animate={reduce ? undefined : { y: ["-140%", "0%", "0%", "140%"] }}
          transition={{
            duration: 1.8,
            times: [0, 0.3, 0.7, 1],
            ease: ["easeOut", "linear", "easeIn"],
            repeat: Infinity,
          }}
        />
      </span>
    </motion.a>
  );
};

export default ScrollCue;
