import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { cardData } from "./GraphicWorks";
import { cloudinary } from "../../lib/utils";

/*
 * Performance notes (the marquee moves every frame, so everything layered on
 * top of it is re-composited every frame):
 * - The edge fades are plain gradients. backdrop-blur here re-blurred two
 *   160px-wide strips of moving content on every frame.
 * - The caption blur is applied only to the hovered card, not to all 20.
 * - Hover-pause and off-screen pause are pure CSS (no React re-renders), so
 *   the animation stays on the compositor thread.
 * - Images load eagerly: this component only mounts once the section is in
 *   view, and lazy images inside a moving track decoded mid-animation.
 */
const MARQUEE_CSS = `
  .marquee-inner {
    animation: marqueeScroll linear infinite;
    will-change: transform;
  }
  .marquee:hover .marquee-inner,
  .marquee[data-paused="true"] .marquee-inner {
    animation-play-state: paused;
  }
  @keyframes marqueeScroll {
    from { transform: translate3d(0, 0, 0); }
    to { transform: translate3d(-50%, 0, 0); }
  }
  @media (prefers-reduced-motion: reduce) {
    .marquee-inner { animation-play-state: paused; }
  }
`;

const cards = [...cardData, ...cardData];

const DesktopCarousel = () => {
  const ref = useRef<HTMLDivElement>(null);
  // Pause while off screen so it stops costing GPU time during the rest of the page
  const onScreen = useInView(ref, { margin: "100px 0px" });

  return (
    <>
      <style>{MARQUEE_CSS}</style>

      <motion.div
        ref={ref}
        data-paused={!onScreen}
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="marquee w-full relative mx-auto overflow-x-hidden overflow-y-visible py-6"
      >
        <div className="absolute left-0 top-0 h-full w-24 md:w-40 z-10 pointer-events-none bg-linear-to-r from-primary-bg via-primary-bg/70 to-transparent" />

        <div
          className="marquee-inner flex w-fit"
          style={{ animationDuration: cardData.length * 5000 + "ms" }}
        >
          <div className="flex">
            {cards.map((card, index) => (
              <div
                key={index}
                className="w-96 mx-2 h-120 relative group rounded-sm hover:scale-101 transition-transform duration-300"
              >
                <img
                  src={cloudinary(card.image, "f_auto,q_auto,w_800,c_limit")}
                  alt={card.title}
                  width={384}
                  height={480}
                  decoding="async"
                  // The duplicate set is only there for the seamless loop
                  aria-hidden={index >= cardData.length || undefined}
                  className="w-full h-full object-cover rounded-sm"
                />
                <div className="absolute bottom-0 left-0 w-full h-full flex items-end justify-center pb-8 px-4 opacity-0 rounded-sm group-hover:opacity-100 group-hover:backdrop-blur-sm transition-opacity duration-500 bg-linear-to-t from-black/60 via-black/20 to-transparent [mask-image:linear-gradient(to_top,rgba(0,0,0,1)_15%,rgba(0,0,0,0)_80%)]">
                  <p className="text-white text-lg font-semibold text-center">
                    {card.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute right-0 top-0 h-full w-24 md:w-40 z-10 pointer-events-none bg-linear-to-l from-primary-bg via-primary-bg/70 to-transparent" />
      </motion.div>
    </>
  );
};

export default DesktopCarousel;
