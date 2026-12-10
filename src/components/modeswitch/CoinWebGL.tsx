import {
  useEffect,
  useImperativeHandle,
  useRef,
  type Ref,
  type RefObject,
} from "react";
import type { CoinHandle } from "./CoinCss";
import type { Mode } from "./coinPose";
import type { CoinScene } from "./coinScene";

type CoinWebGLProps = {
  scene: CoinScene;
  /** The mode being switched to (sets the colours). */
  to: Mode;
  /** The coin's resting box: the camera frames the coin onto it. */
  stage: RefObject<HTMLDivElement | null>;
  ref: Ref<CoinHandle>;
};

/**
 * Shows the shared WebGL coin. Its canvas covers the whole screen, so the
 * coin can fly up past its resting box, and is framed so the coin lands
 * exactly on that box.
 */
const CoinWebGL = ({ scene, to, stage, ref }: CoinWebGLProps) => {
  const host = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({ apply: (pose) => scene.render(pose) }), [
    scene,
  ]);

  useEffect(() => {
    const box = host.current;
    if (!box) return;
    scene.setDestination(to);
    box.appendChild(scene.canvas);

    const layout = () => {
      const area = box.getBoundingClientRect();
      const coin = stage.current?.getBoundingClientRect();
      if (!coin || !area.width) return;
      scene.layout(area.width, area.height, coin.width, {
        x: coin.left + coin.width / 2 - (area.left + area.width / 2),
        y: coin.top + coin.height / 2 - (area.top + area.height / 2),
      });
    };
    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(box);
    return () => {
      observer.disconnect();
      scene.canvas.remove();
    };
  }, [scene, to, stage]);

  // `fixed` inside the moving panel: covers the panel, moves with it
  return (
    <div
      ref={host}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0"
    />
  );
};

export default CoinWebGL;
