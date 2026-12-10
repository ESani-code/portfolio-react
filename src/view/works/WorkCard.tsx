import { useState, type PointerEvent } from "react";
import { cloudinary, cloudinaryPoster } from "../../lib/utils";
import { categoryLabel, type Work } from "./works";

type WorkCardProps = {
  work: Work;
  index: number;
  onOpen: () => void;
};

/**
 * Gallery tile, filling the box its grid gives it. Images load compressed & lazily; videos show a still frame and
 * only download a small preview while hovered (desktop). On touch devices the
 * video plays in the lightbox instead, keeping phones light.
 */
const WorkCard = ({ work, index, onOpen }: WorkCardProps) => {
  const [loaded, setLoaded] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const isVideo = work.kind === "video";

  const thumb = isVideo
    ? cloudinaryPoster(work.src, 720)
    : cloudinary(work.src, "f_auto,q_auto,w_720,c_limit");

  const startPreview = (e: PointerEvent) => {
    if (isVideo && e.pointerType === "mouse") setPreviewing(true);
  };

  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerEnter={startPreview}
      onPointerLeave={() => setPreviewing(false)}
      className="group relative block size-full overflow-hidden rounded-sm bg-secondary-bg text-left focus-visible:outline-2 focus-visible:outline-accent-color"
      aria-label={`Open ${work.title}`}
    >
      <img
        src={thumb}
        alt={work.title}
        loading={index < 6 ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`absolute inset-0 size-full object-cover transition-[opacity,transform] duration-700 ease-out group-hover:scale-[1.04] ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />

      {isVideo && previewing && (
        <video
          src={cloudinary(work.src, "q_auto,f_auto,w_720,c_limit")}
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
        />
      )}

      {/* Play badge for videos */}
      {isVideo && (
        <span className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 backdrop-blur-sm text-white transition-opacity duration-300 group-hover:opacity-0">
          <i className="bi bi-play-fill text-lg" />
        </span>
      )}

      {/* Caption: always visible on touch, slides up on hover for desktop */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-linear-to-t from-black/80 via-black/30 to-transparent p-4 pt-12 transition-all duration-500 lg:translate-y-4 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-visible:translate-y-0 lg:group-focus-visible:opacity-100">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-accent-color">
            {categoryLabel[work.category]}
          </p>
          <h3 className="mt-1 text-xl md:text-2xl uppercase leading-none text-white">
            {work.title}
          </h3>
        </div>
        <i className="bi bi-arrow-up-right text-white text-lg" />
      </div>
    </button>
  );
};

export default WorkCard;
