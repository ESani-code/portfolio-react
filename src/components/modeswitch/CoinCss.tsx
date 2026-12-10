import { useImperativeHandle, useRef, type Ref } from "react";
import CoinFace from "./CoinFace";
import { COIN, EDGE_SLICES, EDGE_SLICE_LENGTH } from "./coinGeometry";
import type { CoinPose } from "./coinPose";
import type { SwitchPalette } from "./palette";

export type CoinHandle = {
  /** Draw the coin in this pose. Called every frame by <Coin>. */
  apply: (pose: CoinPose) => void;
};

type CoinCssProps = {
  palette: SwitchPalette;
  ref: Ref<CoinHandle>;
};

/** Sizes as a percentage of the coin (the stage is a size container). */
const cq = (diameters: number) => `${diameters * 100}cqw`;

/**
 * The coin in CSS 3D, for browsers without WebGL: two faces back to back
 * and a rim of thin ridged slices standing round the circle, so it has
 * real thickness as it turns. Its pose is written straight to the
 * element's transform, without re-rendering React.
 */
const CoinCss = ({ palette, ref }: CoinCssProps) => {
  const coin = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    apply: ({ lift, scale, squash, rotX, rotZ }) => {
      if (!coin.current) return;
      coin.current.style.transform =
        `translateY(${cq(-lift)}) scale3d(${scale}, ${scale * squash}, ${scale}) ` +
        `rotateX(${COIN.tiltX}deg) rotateY(${COIN.tiltY}deg) ` +
        `rotateZ(${rotZ}deg) rotateX(${rotX}deg)`;
    },
  }));

  const half = cq(COIN.thickness / 2);
  const ridges = `repeating-linear-gradient(90deg, ${palette.rim[0]} 0 1.5px, ${palette.rim[1]} 1.5px 3px)`;

  return (
    <div ref={coin} className="mode-coin-3d absolute inset-0">
      {EDGE_SLICES.map((deg) => (
        <span
          key={deg}
          className="absolute top-1/2 left-1/2"
          style={{
            width: cq(EDGE_SLICE_LENGTH),
            height: cq(COIN.thickness),
            marginLeft: cq(-EDGE_SLICE_LENGTH / 2),
            marginTop: cq(-COIN.thickness / 2),
            background: ridges,
            transform: `rotateZ(${deg}deg) translateY(${cq(-0.5)}) rotateX(90deg)`,
          }}
        />
      ))}
      <div
        className="mode-coin-face absolute inset-0"
        style={{ transform: `translateZ(${half})` }}
      >
        <CoinFace mode="creative" palette={palette} />
      </div>
      <div
        className="mode-coin-face absolute inset-0"
        style={{ transform: `rotateX(180deg) translateZ(${half})` }}
      >
        <CoinFace mode="developer" palette={palette} />
      </div>
    </div>
  );
};

export default CoinCss;
