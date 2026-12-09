import { useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "react-router-dom";
import WorkCard from "./WorkCard";
import Lightbox from "./Lightbox";
import { categories, works, type WorkCategory } from "./works";

type Filter = WorkCategory | "all";

const isFilter = (v: string | null): v is Filter =>
  categories.some((c) => c.id === v);

/** Filterable masonry grid of every creative work, with a lightbox viewer. */
const Gallery = () => {
  const [params, setParams] = useSearchParams();
  const raw = params.get("filter");
  const filter: Filter = isFilter(raw) ? raw : "all";
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const items = useMemo(
    () => (filter === "all" ? works : works.filter((w) => w.category === filter)),
    [filter],
  );

  const setFilter = (next: Filter) => {
    setParams(next === "all" ? {} : { filter: next }, {
      replace: true,
      preventScrollReset: true,
    });
  };

  const close = useCallback(() => setOpenIndex(null), []);

  return (
    <section aria-label="Works gallery" className="px-5 md:px-10 pb-24">
      {/* Filter bar */}
      <div className="sticky top-0 z-40 -mx-5 md:-mx-10 px-5 md:px-10 py-4 mb-6 bg-primary-bg/80 backdrop-blur-md border-b border-white/10">
        <div
          role="tablist"
          aria-label="Filter works"
          className="flex gap-2 overflow-x-auto [scrollbar-width:none]"
        >
          {categories.map(({ id, label }) => {
            const count =
              id === "all"
                ? works.length
                : works.filter((w) => w.category === id).length;
            const active = filter === id;
            return (
              <button
                key={id}
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(id)}
                className={`relative shrink-0 rounded-full px-4 md:px-5 py-2 text-xs md:text-sm font-semibold uppercase tracking-wider transition-colors duration-300 ${
                  active ? "text-white" : "text-white/60 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="works-filter-pill"
                    className="absolute inset-0 rounded-full bg-accent-color"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  />
                )}
                <span className="relative">
                  {label}
                  <sup className="ml-1 text-[0.65em] opacity-70">{count}</sup>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Masonry grid (CSS columns: no layout JS, cheap on phones) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={filter}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="columns-1 sm:columns-2 lg:columns-3 2xl:columns-4 gap-4"
        >
          {items.map((work, i) => (
            <motion.div
              key={work.id}
              className="mb-4 break-inside-avoid"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.6,
                delay: (i % 4) * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <WorkCard work={work} index={i} onOpen={() => setOpenIndex(i)} />
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {openIndex !== null && (
          <Lightbox
            items={items}
            index={openIndex}
            onClose={close}
            onChange={setOpenIndex}
          />
        )}
      </AnimatePresence>
    </section>
  );
};

export default Gallery;
