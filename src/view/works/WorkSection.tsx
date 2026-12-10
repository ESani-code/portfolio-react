import { Suspense, type ReactNode } from "react";
import { motion } from "motion/react";
import WorkCard from "./WorkCard";
import MasonryGrid from "./MasonryGrid";
import RowGrid, { GridSkeleton } from "./RowGrid";
import { type Work, type sections } from "./works";

type WorkSectionProps = {
  section: (typeof sections)[number];
  works: Work[];
  /** Section number shown in the heading (01, 02…). */
  number: number;
  onOpen: (index: number) => void;
};

/** A tile rises in as it scrolls into view, staggered along the row. */
const Reveal = ({
  index,
  className,
  children,
}: {
  index: number;
  className?: string;
  children: ReactNode;
}) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{
      duration: 0.6,
      delay: (index % 4) * 0.06,
      ease: [0.16, 1, 0.3, 1],
    }}
  >
    {children}
  </motion.div>
);

/** One category of the works page: its heading and its grid of pieces. */
const WorkSection = ({ section, works, number, onOpen }: WorkSectionProps) => {
  const Grid = section.layout === "rows" ? RowGrid : MasonryGrid;
  return (
    <section
      id={section.anchor}
      aria-labelledby={`${section.anchor}-title`}
      className="scroll-mt-24 pt-10 md:pt-16"
    >
      <div className="mb-6 flex items-end justify-between gap-4 border-b border-white/10 pb-4 md:mb-8">
        <h2
          id={`${section.anchor}-title`}
          className="font-black uppercase leading-none text-[clamp(2rem,7vw,5rem)]"
        >
          <span className="mr-3 align-top font-mono text-[0.25em] font-bold text-accent-color">
            {String(number).padStart(2, "0")}
          </span>
          {section.label}
        </h2>

        {/* Number of works in the section is displayed in the header, but it is currently commented out. If you want to display the number of pieces, you can uncomment the following code: */}
        {/* <p className="shrink-0 font-mono text-xs uppercase tracking-widest text-white/60">
          {String(works.length).padStart(2, "0")} pieces
        </p> */}
      </div>

      <Suspense fallback={<GridSkeleton count={works.length} />}>
        <Grid
          works={works}
          renderItem={(work, i) => (
            <Reveal index={i} className="h-full">
              <WorkCard work={work} index={i} onOpen={() => onOpen(i)} />
            </Reveal>
          )}
        />
      </Suspense>
    </section>
  );
};

export default WorkSection;
