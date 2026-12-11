import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { cn } from "../../lib/utils";
import { experience, type Experience } from "./experience";
import LogoCarousel from "./LogoCarousel";

/*
 * Experience timeline for the Creative About section.
 *
 * A vertical spine runs through the list and fills in red as you scroll;
 * outlined year markers break it into chapters. On desktop the roles
 * alternate either side of the spine with their dates opposite; on phones
 * the spine sits on the left and everything reads top to bottom.
 *
 * Performance: the spine fill is a scaleY transform (compositor-only), and
 * each entry animates in once when it first scrolls into view.
 */

const EASE = [0.16, 1, 0.3, 1] as const;

/** Spine position: left edge on phones, centre from md up. */
const SPINE = "left-[11px] md:left-1/2";

const formatDates = ({ start, end }: Experience) =>
  start ? `${start} — ${end ?? "Present"}` : `Until ${end ?? "Present"}`;

/** Groups consecutive entries that share a year, keeping their order. */
const byYear = (items: Experience[]) =>
  items.reduce<{ year: string; items: Experience[] }[]>((groups, item) => {
    const last = groups[groups.length - 1];
    if (last?.year === item.year) last.items.push(item);
    else groups.push({ year: item.year, items: [item] });
    return groups;
  }, []);

const YearMarker = ({ year }: { year: string }) => (
  <div className="relative flex py-6 pl-10 md:justify-center md:py-10 md:pl-0">
    {/* The background cuts the spine behind the number */}
    <span className="relative bg-primary-bg font-display text-[clamp(3rem,7vw,6rem)] leading-none tracking-wider text-transparent [-webkit-text-stroke:1.5px_var(--accent-color)] md:px-6">
      {year}
    </span>
  </div>
);

type EntryProps = {
  item: Experience;
  /** Which side of the spine the card sits on (desktop). */
  side: "left" | "right";
};

const TimelineEntry = ({ item, side }: EntryProps) => {
  const current = item.end === null;
  const onLeft = side === "left";

  return (
    <li className="relative grid grid-cols-1 pb-12 pl-10 md:grid-cols-2 md:pb-16 md:pl-0">
      {/* Node on the spine; ongoing roles pulse */}
      <span
        aria-hidden="true"
        className={cn("absolute top-1 size-3.5 -translate-x-1/2", SPINE)}
      >
        {current && (
          <span className="absolute inset-0 animate-ping rounded-full bg-accent-color/60" />
        )}
        <span
          className={cn(
            "absolute inset-0 rounded-full border-2 border-accent-color",
            current ? "bg-accent-color" : "bg-primary-bg",
          )}
        />
      </span>

      {/* Connector from the node towards the card (desktop) */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-3.25 hidden h-px w-10 bg-accent-color/40 md:block",
          onLeft ? "right-1/2 mr-3" : "left-1/2 ml-3",
        )}
      />

      {/* Date: opposite the card on desktop, above it on phones */}
      <p
        className={cn(
          "mb-3 font-mono text-[11px] uppercase tracking-[0.25em] text-white/50 md:row-start-1 md:mb-0 md:pt-0.5 md:text-xs",
          onLeft
            ? "md:col-start-2 md:pl-16"
            : "md:col-start-1 md:pr-16 md:text-right",
        )}
      >
        {formatDates(item)}
      </p>

      <motion.article
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.8, ease: EASE }}
        className={cn(
          "md:row-start-1",
          onLeft
            ? "md:col-start-1 md:pr-16 md:text-right"
            : "md:col-start-2 md:pl-16",
        )}
      >
        <div
          className={cn(
            "flex flex-wrap items-center gap-x-3 gap-y-1",
            onLeft && "md:flex-row-reverse",
          )}
        >
          <h4 className="font-display text-4xl uppercase leading-none tracking-wider md:text-5xl">
            {item.org}
          </h4>
          {current && (
            <span className="rounded-full border border-accent-color/50 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-accent-color">
              Now
            </span>
          )}
        </div>
        <p className="mt-2 text-sm font-medium text-accent-color md:text-base">
          {item.role}
        </p>
        <p
          className={cn(
            "mt-3 max-w-md text-sm font-light leading-relaxed text-white/65",
            onLeft && "md:ml-auto",
          )}
        >
          {item.summary}
        </p>
      </motion.article>
    </li>
  );
};

const ExperienceTimeline = () => {
  const listRef = useRef<HTMLOListElement>(null);
  // Spine fill follows the scroll through the list
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 80%", "end 55%"],
  });
  const fill = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  let index = 0; // running position across years, for left/right alternation

  return (
    <section
      aria-labelledby="experience-title"
      className="relative w-full px-4 pt-8 lg:pt-16 pb-10 text-left md:px-3 "
    >
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-center">
        <div>
          <h3
            id="experience-title"
            className="font-display text-[clamp(3rem,9vw,7rem)] text-center uppercase leading-[0.9] tracking-wider"
          >
            The journey <span className="text-accent-color">so far</span>
          </h3>
        </div>

        {/* Unnecessary Details */}
        {/* <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/50 md:text-xs">
          {experience.length} roles · 2024 — Now
        </p> */}
      </div>

      {/* Brands I've worked with, directly under the heading */}
      <LogoCarousel className="mt-6 md:mt-8" />

      <ol ref={listRef} className="relative mt-10 md:mt-5">
        {/* Spine: faint track, plus an accent fill that grows on scroll */}
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-y-0 w-px -translate-x-1/2 bg-white/10",
            SPINE,
          )}
        >
          <motion.div
            className="absolute inset-0 origin-top bg-accent-color"
            style={{ scaleY: fill }}
          />
        </div>

        {byYear(experience).map(({ year, items }) => (
          <li key={year} className="relative">
            <YearMarker year={year} />
            <ol>
              {items.map((item) => (
                <TimelineEntry
                  key={`${item.org}-${item.role}`}
                  item={item}
                  side={index++ % 2 === 0 ? "right" : "left"}
                />
              ))}
            </ol>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default ExperienceTimeline;
