import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLocation, useSearchParams } from "react-router-dom";
import WorkSection from "./WorkSection";
import Lightbox from "./Lightbox";
import { aspectsOf } from "./mediaAspect";
import { sections, works, type WorkCategory } from "./works";

/** Each section's works, in data order. */
const worksBySection = Object.fromEntries(
  sections.map((s) => [s.id, works.filter((w) => w.category === s.id)]),
) as Record<WorkCategory, typeof works>;

/**
 * Older links used ?filter=… to open one category: send them to its
 * section instead ("video" was merged into motion design).
 */
const LEGACY_FILTERS: Record<string, WorkCategory> = {
  graphics: "graphics",
  motion: "motion",
  video: "motion",
};

/** Which section is in the middle band of the screen, for the nav pill. */
const useActiveSection = () => {
  const [active, setActive] = useState<WorkCategory>(sections[0].id);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const section = sections.find((s) => s.anchor === entry.target.id);
          if (section) setActive(section.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const s of sections) {
      const el = document.getElementById(s.anchor);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);
  return active;
};

/** How long a jump to a section keeps it in place while the page settles. */
const HOLD_MS = 1500;

/** Brings /works#motion-design or /works?filter=motion to its section. */
const useJumpToSection = () => {
  const { hash } = useLocation();
  const [params] = useSearchParams();
  const filter = params.get("filter");
  useEffect(() => {
    const id = filter && LEGACY_FILTERS[filter];
    const anchor = id
      ? sections.find((s) => s.id === id)?.anchor
      : hash.slice(1);
    if (!anchor) return;

    // The grids above render once their pieces are measured, then images
    // and lazy sections settle. So, once measured, hold the section at the
    // top for a moment, until the page stops moving or the visitor scrolls.
    let frame = 0;
    let cancelled = false;
    const stop = () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
    const hold = (until: number) => {
      const el = document.getElementById(anchor);
      if (el) {
        const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
        if (Math.abs(el.getBoundingClientRect().top - margin) > 1)
          el.scrollIntoView({ behavior: "instant", block: "start" });
      }
      if (performance.now() < until)
        frame = requestAnimationFrame(() => hold(until));
    };
    aspectsOf(works).then(() => {
      if (!cancelled) hold(performance.now() + HOLD_MS);
    });

    // The visitor taking over: a wheel, a touch, or a scrolling key (not
    // any key: Esc, for one, skips the intro)
    const SCROLL_KEYS = [
      "ArrowUp",
      "ArrowDown",
      "PageUp",
      "PageDown",
      "Home",
      "End",
      " ",
    ];
    const onKey = (e: KeyboardEvent) => SCROLL_KEYS.includes(e.key) && stop();
    addEventListener("wheel", stop, { passive: true });
    addEventListener("touchstart", stop, { passive: true });
    addEventListener("keydown", onKey);
    return () => {
      stop();
      removeEventListener("wheel", stop);
      removeEventListener("touchstart", stop);
      removeEventListener("keydown", onKey);
    };
  }, [filter, hash]);
};

/** The works page's sections (one per category), with a lightbox viewer. */
const Gallery = () => {
  const active = useActiveSection();
  useJumpToSection();
  const [open, setOpen] = useState<{
    section: WorkCategory;
    index: number;
  } | null>(null);

  const close = useCallback(() => setOpen(null), []);
  const change = useCallback(
    (index: number) => setOpen((o) => (o ? { ...o, index } : o)),
    [],
  );

  return (
    <div className="px-5 md:px-10 pb-24">
      {/* Section nav: jumps between categories, highlights the current one */}
      <nav
        aria-label="Work categories"
        className="sticky top-0 z-40 -mx-5 md:-mx-10 px-5 md:px-10 py-4 bg-primary-bg/80 backdrop-blur-md border-b border-white/10"
      >
        <ul className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
          {sections.map(({ id, label, anchor }) => {
            const current = active === id;
            return (
              <li key={id} className="shrink-0">
                <a
                  href={`#${anchor}`}
                  aria-current={current ? "true" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    document
                      .getElementById(anchor)
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className={`relative block rounded-full px-4 md:px-5 py-2 text-xs md:text-sm font-semibold uppercase tracking-wider transition-colors duration-300 ${
                    current ? "text-white" : "text-white/60 hover:text-white"
                  }`}
                >
                  {current && (
                    <motion.span
                      layoutId="works-section-pill"
                      className="absolute inset-0 rounded-full bg-accent-color"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 34,
                      }}
                    />
                  )}
                  <span className="relative">
                    {label}
                    <sup className="ml-1 text-[0.65em] opacity-70">
                      {worksBySection[id].length}
                    </sup>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {sections.map((section, i) => (
        <WorkSection
          key={section.id}
          section={section}
          works={worksBySection[section.id]}
          number={i + 1}
          onOpen={(index) => setOpen({ section: section.id, index })}
        />
      ))}

      <AnimatePresence>
        {open && (
          <Lightbox
            items={worksBySection[open.section]}
            index={open.index}
            onClose={close}
            onChange={change}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Gallery;
