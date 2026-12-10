import { useEffect } from "react";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { cloudinary } from "../../lib/utils";
import VideoPlayer from "./VideoPlayer";
import { categoryLabel, type Work } from "./works";

type LightboxProps = {
  items: Work[];
  index: number;
  onClose: () => void;
  onChange: (index: number) => void;
};

const SWIPE_THRESHOLD = 80;

/** Full-screen viewer for the works gallery: keyboard, swipe & button navigation. */
const Lightbox = ({ items, index, onClose, onChange }: LightboxProps) => {
  const work = items[index];
  const total = items.length;
  const go = (step: number) => onChange((index + step + total) % total);

  // Keyboard controls + scroll lock while open
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onChange((index + 1) % total);
      if (e.key === "ArrowLeft") onChange((index - 1 + total) % total);
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [index, total, onClose, onChange]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -SWIPE_THRESHOLD) go(1);
    else if (info.offset.x > SWIPE_THRESHOLD) go(-1);
  };

  return (
    <motion.div
      className="fixed inset-0 z-9990 flex flex-col bg-black/95 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      role="dialog"
      aria-modal="true"
      aria-label={work.title}
      onClick={onClose}
    >
      {/* Top bar */}
      <div
        className="flex items-start justify-between gap-4 px-5 md:px-10 pt-5 md:pt-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <p className="font-mono text-xs text-accent-color tracking-widest">
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            <span className="text-white/50"> · {categoryLabel[work.category]}</span>
          </p>
          <h2 className="mt-2 text-xl md:text-3xl font-black uppercase">
            {work.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 hover:bg-accent-color hover:border-accent-color transition-colors"
        >
          <i className="bi bi-x-lg" />
        </button>
      </div>

      {/* Media */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 md:px-24 py-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={work.id}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.4}
            onDragEnd={onDragEnd}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-full max-w-full items-center justify-center touch-pan-y"
          >
            {work.kind === "video" ? (
              <VideoPlayer src={work.src} title={work.title} />
            ) : (
              <img
                src={cloudinary(work.src, "f_auto,q_auto,w_1800,c_limit")}
                alt={work.title}
                draggable={false}
                className="max-h-[72svh] max-w-full rounded-sm object-contain select-none"
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Prev / next (desktop); phones swipe */}
        <button
          type="button"
          aria-label="Previous work"
          onClick={(e) => {
            e.stopPropagation();
            go(-1);
          }}
          className="hidden md:flex absolute left-6 h-12 w-12 items-center justify-center rounded-full border border-white/20 hover:bg-accent-color hover:border-accent-color transition-colors"
        >
          <i className="bi bi-arrow-left" />
        </button>
        <button
          type="button"
          aria-label="Next work"
          onClick={(e) => {
            e.stopPropagation();
            go(1);
          }}
          className="hidden md:flex absolute right-6 h-12 w-12 items-center justify-center rounded-full border border-white/20 hover:bg-accent-color hover:border-accent-color transition-colors"
        >
          <i className="bi bi-arrow-right" />
        </button>
      </div>

      {/* Phones: swipe on images, or these buttons (a video's own controls
          take its drags, so it can't be swiped) */}
      <div
        className="md:hidden flex items-center justify-between gap-4 px-5 pb-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Previous work"
          onClick={() => go(-1)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 active:bg-accent-color active:border-accent-color"
        >
          <i className="bi bi-arrow-left" />
        </button>
        <p className="text-center font-mono text-[11px] text-white/50">
          {work.kind === "video" ? "tap outside to close" : "swipe to browse · tap outside to close"}
        </p>
        <button
          type="button"
          aria-label="Next work"
          onClick={() => go(1)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 active:bg-accent-color active:border-accent-color"
        >
          <i className="bi bi-arrow-right" />
        </button>
      </div>
    </motion.div>
  );
};

export default Lightbox;
