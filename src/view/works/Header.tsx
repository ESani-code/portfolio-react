import { motion } from "motion/react";
import TransitionLink from "../../components/TransitionLink";
import { categoryLabel, works, type WorkCategory } from "./works";

const LOGO =
  "https://res.cloudinary.com/don03rsnm/image/upload/f_auto,q_auto,w_200/v1788169036/fsdgArtboard_1_copy_2_8x_q6zsw7.png";

/** Delay so the title reveal starts as the page-transition curtain opens. */
const REVEAL_DELAY = 0.55;
const EASE = [0.16, 1, 0.3, 1] as const;

const counts = works.reduce<Record<WorkCategory, number>>(
  (acc, w) => ({ ...acc, [w.category]: acc[w.category] + 1 }),
  { graphics: 0, motion: 0, video: 0 },
);

const Line = ({ children, i }: { children: React.ReactNode; i: number }) => (
  <span className="block overflow-hidden">
    <motion.span
      className="block"
      initial={{ y: "105%" }}
      animate={{ y: "0%" }}
      transition={{ delay: REVEAL_DELAY + i * 0.12, duration: 0.9, ease: EASE }}
    >
      {children}
    </motion.span>
  </span>
);

const Header = () => {
  return (
    <header className="relative px-5 md:px-10 pt-6 md:pt-8">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <TransitionLink to="/" label="HOME" aria-label="Back to home">
          <img src={LOGO} alt="Design Labs logo" className="h-12 md:h-16 w-auto" />
        </TransitionLink>

        <TransitionLink
          to="/#motion-designs"
          label="HOME"
          className="group inline-flex items-center gap-2 border border-white/20 rounded-full px-5 py-2 text-sm font-medium hover:bg-accent-color hover:border-accent-color transition-colors duration-300"
        >
          <i className="bi bi-arrow-left transition-transform duration-300 group-hover:-translate-x-1" />
          Back home
        </TransitionLink>
      </div>

      {/* Title block */}
      <div className="min-h-[60svh] md:min-h-[70svh] flex flex-col justify-end pb-10 md:pb-14">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: REVEAL_DELAY, duration: 0.6 }}
          className="font-mono text-accent-color text-xs md:text-sm font-bold tracking-widest mb-6"
        >
          // The Archive — {works.length} projects
        </motion.p>

        <h1 className="font-black uppercase leading-[0.9] text-[clamp(6rem,24vw,22rem)]">
          <Line i={0}>All</Line>
          <Line i={1}>
            <span className="text-accent-color">Works</span>
            <span className="align-top text-[0.18em] font-medium tracking-normal ml-2 md:ml-4 text-white/60">
              ({String(works.length).padStart(2, "0")})
            </span>
          </Line>
        </h1>

        <div className="mt-8 md:mt-12 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 0.8, y: 0 }}
            transition={{ delay: REVEAL_DELAY + 0.35, duration: 0.7, ease: EASE }}
            className="max-w-md text-sm md:text-base leading-relaxed font-light"
          >
            Graphic design, motion design and video editing: a running archive
            of visuals made for brands, events, start-ups and communities.
          </motion.p>

          <motion.ul
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: REVEAL_DELAY + 0.45, duration: 0.7, ease: EASE }}
            className="flex gap-6 md:gap-10 text-[11px] md:text-xs font-medium uppercase tracking-widest"
          >
            {(Object.keys(counts) as WorkCategory[]).map((c) => (
              <li key={c} className="flex flex-col">
                <span className="font-display text-5xl md:text-7xl text-accent-color leading-none">
                  {String(counts[c]).padStart(2, "0")}
                </span>
                <span className="mt-2 text-white/70">{categoryLabel[c]}</span>
              </li>
            ))}
          </motion.ul>
        </div>
      </div>
    </header>
  );
};

export default Header;
