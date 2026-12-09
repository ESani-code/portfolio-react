import { motion, type Variants } from "motion/react";
import AsciiText from "../../components/AsciiText";
import FooterGlow from "./FooterGlow";
import LocalTime from "./LocalTime";
import type { ContactLink } from "./Links";

type FooterProps = {
  eyebrow: string;
  /** Two headline lines; the second is accented. */
  headline: [string, string];
  blurb: string;
  links: ContactLink[];
  /** Giant word set across the bottom of the footer. */
  wordmark: string;
  credit: string;
};

const EASE = [0.16, 1, 0.3, 1] as const;

// Masked reveals: the in-view trigger lives on the (unclipped) parent and
// propagates to children. Observing the translated child itself never fires
// because it starts clipped by its overflow-hidden mask.
const lineVariants: Variants = {
  hidden: { y: "105%" },
  shown: (i: number) => ({
    y: "0%",
    transition: { duration: 0.9, delay: i * 0.12, ease: EASE },
  }),
};

/** Full-screen footer layout shared by the Creative and Developer modes. */
const Footer = ({
  eyebrow,
  headline,
  blurb,
  links,
  wordmark,
  credit,
}: FooterProps) => {
  return (
    // Bottom padding keeps the wordmark clear of the floating nav bar
    // (fixed to the bottom of the screen on every breakpoint)
    <section className="relative isolate w-full min-h-svh flex flex-col justify-between overflow-hidden px-5 md:px-10 pt-14 md:pt-20 pb-28 lg:pb-32 text-left">
      <FooterGlow />

      {/* Top row */}
      <div className="flex items-center justify-between gap-4 font-mono text-[11px] md:text-xs uppercase tracking-widest">
        <span className="text-accent-color font-bold">{eyebrow}</span>
        <span className="hidden sm:inline text-white/70">
          <LocalTime />
        </span>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="group inline-flex items-center gap-2 text-white/70 hover:text-white transition-colors"
        >
          Back to top
          <i className="bi bi-arrow-up transition-transform duration-300 group-hover:-translate-y-1" />
        </button>
      </div>

      {/* Middle: headline + links */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 py-12">
        <motion.h2
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.5 }}
          className="lg:col-span-7 font-black uppercase leading-[0.95] text-[clamp(3.5rem,14vw,10rem)] lg:text-[8vw]"
        >
          {headline.map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.06em]">
              <motion.span
                custom={i}
                variants={lineVariants}
                className={`block ${i === 1 ? "text-accent-color" : ""}`}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </motion.h2>

        <div className="lg:col-span-5 flex flex-col justify-end gap-8">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 0.8, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: EASE }}
            className="max-w-md text-sm md:text-base leading-relaxed font-light"
          >
            {blurb}
          </motion.p>

          <ul className="border-t border-white/15">
            {links.map(({ link, icon, label }, i) => (
              <motion.li
                key={link}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.08, ease: EASE }}
              >
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative flex items-center justify-between overflow-hidden border-b border-white/15 py-4 md:py-5 px-2"
                >
                  {/* Hover fill rises from the bottom */}
                  <span className="absolute inset-0 translate-y-full bg-accent-color transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0" />
                  <span className="relative flex items-center gap-4">
                    <i className={`bi ${icon} text-xl md:text-2xl`} />
                    <span className="font-display uppercase tracking-wide text-3xl md:text-5xl leading-none">
                      {label}
                    </span>
                  </span>
                  <i className="bi bi-arrow-up-right relative text-xl md:text-2xl transition-transform duration-500 group-hover:rotate-45" />
                </a>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom: credits + giant wordmark */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 pb-3 font-mono text-[10px] md:text-xs uppercase tracking-widest text-white/50">
          <span>
            © {new Date().getFullYear()} {credit}. All rights reserved.
          </span>
          <span>Designed &amp; built by Emmanuel Sani</span>
        </div>

        <AsciiText
          text={wordmark.toUpperCase()}
          className="font-display text-accent-color"
        />
      </div>
    </section>
  );
};

export default Footer;
