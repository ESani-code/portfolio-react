import { cn } from "../../lib/utils";
import portrait880 from "../../assets/images/portrait-mono-880.webp";
import portrait480 from "../../assets/images/portrait-mono-480.webp";

/*
 * Floating monochrome head for the Developer hero.
 *
 * The cut-out (transparent background) and the grey/contrast grade are baked
 * into the WebP files, so there is no CSS filter cost at runtime. The scanline
 * overlay is masked by the image itself so it only covers the head, and the
 * shoulders fade out at the bottom. Only the float moves (a transform).
 */

type PortraitProps = {
  className?: string;
};

const Portrait = ({ className }: PortraitProps) => (
  <div className={cn("dev-portrait relative", className)}>
    {/* Red glow behind the head */}
    <div className="absolute inset-[8%_6%_18%] rounded-full bg-accent-color/25 blur-3xl" />

    <div className="dev-portrait__fade relative">
      <img
        src={portrait880}
        srcSet={`${portrait480} 480w, ${portrait880} 880w`}
        sizes="(min-width: 768px) 24rem, 70vw"
        width={880}
        height={911}
        alt="Emmanuel Sani"
        decoding="async"
        fetchPriority="high"
        draggable={false}
        className="block h-auto w-full select-none"
      />
      {/* CRT scanlines, clipped to the head's own shape */}
      <div
        aria-hidden="true"
        className="dev-portrait__scanlines absolute inset-0"
        style={{
          maskImage: `url(${portrait480})`,
          WebkitMaskImage: `url(${portrait480})`,
        }}
      />
    </div>
  </div>
);

export default Portrait;
