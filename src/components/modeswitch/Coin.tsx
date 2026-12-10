import { useEffect, useRef, useState } from "react";
import CoinCss, { type CoinHandle } from "./CoinCss";
import CoinWebGL from "./CoinWebGL";
import { readyCoinScene } from "./coinLoader";
import { coinPose, restingPose, type Mode } from "./coinPose";
import { PALETTES } from "./palette";

type CoinProps = {
  from: Mode;
  to: Mode;
  /** Reduced motion: no toss, the coin is shown already landed. */
  reduced: boolean;
};

/**
 * The tossed coin. One clock drives it: every frame the pose for that
 * moment is handed to whichever renderer is in use (WebGL when it's
 * ready, CSS 3D otherwise), and the shadow is shrunk as the coin rises.
 */
const Coin = ({ from, to, reduced }: CoinProps) => {
  const stage = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLSpanElement>(null);
  const renderer = useRef<CoinHandle>(null);
  // Chosen once per flip, so a renderer never changes mid-toss
  const [scene] = useState(readyCoinScene);

  useEffect(() => {
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const pose = reduced ? restingPose(to) : coinPose(t, from, to);
      renderer.current?.apply(pose);
      if (shadow.current) {
        const near = 1 / (1 + pose.lift * 2.2);
        shadow.current.style.transform = `scale(${near * pose.scale})`;
        shadow.current.style.opacity = String(0.35 * near);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [from, to, reduced]);

  return (
    <>
      <div
        ref={stage}
        className="mode-coin-stage relative aspect-square w-[min(52vw,34svh,20rem)] shrink-0 [container-type:size]"
      >
        {/* Orbit ring round the resting coin, as in the reference */}
        <span
          aria-hidden="true"
          className="mode-coin-orbit absolute -inset-[18%] rounded-full border border-dashed border-current opacity-30"
        />
        <span
          ref={shadow}
          aria-hidden="true"
          className="absolute inset-x-[12%] -bottom-[14%] h-[10%] rounded-[50%] bg-black blur-md"
        />
        {!scene && <CoinCss ref={renderer} palette={PALETTES[to]} />}
      </div>
      {/* Outside the stage: a size container would trap the full-screen canvas */}
      {scene && (
        <CoinWebGL ref={renderer} scene={scene} to={to} stage={stage} />
      )}
    </>
  );
};

export default Coin;
