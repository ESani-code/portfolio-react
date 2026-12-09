import { useRef } from "react";
import { useInView } from "motion/react";
import "../../styles/CameraVisual.css";

/*
 * Visual for the ESP32-CAM project, which has no screen to screenshot:
 * the device's OLED showing a caption, above the request pipeline with a
 * highlight travelling along it. Pure CSS animation (opacity and
 * transform), paused while off screen and still under reduced motion.
 */

const PIPELINE = [
  "Button",
  "ESP32-CAM",
  "Relay",
  "OpenRouter",
  "OLED + Telegram",
];

const CameraVisual = () => {
  const ref = useRef<HTMLDivElement>(null);
  const onScreen = useInView(ref);

  return (
    <div
      ref={ref}
      data-paused={!onScreen}
      role="img"
      aria-label="Diagram: a button press on the ESP32-CAM sends a photo through a relay server to an AI model on OpenRouter; the caption shows on the OLED and is sent to Telegram."
      className="camera-visual relative flex aspect-[16/10] flex-col items-center justify-center gap-6 overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,rgb(255_35_64/0.12),transparent_65%)] px-4 md:gap-8"
    >
      {/* OLED screen (128 x 64, so 2:1) in a device bezel */}
      <div className="rounded-xl border border-white/10 bg-[#161618] p-2.5 shadow-[0_20px_50px_-20px_rgb(0_0_0)] md:p-3.5">
        <div className="camera-visual__oled relative aspect-[2/1] w-[min(62vw,19rem)] overflow-hidden rounded-[3px] bg-black px-3 py-2 font-mono text-[#cfe8ff] md:w-[min(30vw,21rem)] md:px-4 md:py-3">
          <div className="flex items-center justify-between border-b border-[#cfe8ff]/30 pb-1 text-[8px] tracking-widest md:text-[10px]">
            <span>AI CAM</span>
            <span className="camera-visual__blink">● REC</span>
          </div>
          <p className="camera-visual__caption mt-1.5 text-[9px] leading-snug md:mt-2 md:text-[12px]">
            A desk with an open laptop, a notebook and a cup of coffee beside a
            window.
          </p>
          <p className="absolute right-3 bottom-1.5 text-[7px] text-[#cfe8ff]/50 md:right-4 md:text-[9px]">
            1/2
          </p>
        </div>
      </div>

      {/* Request pipeline */}
      <ol className="flex max-w-full flex-wrap items-center justify-center gap-x-1.5 gap-y-2 font-mono text-[9px] uppercase tracking-[0.12em] md:text-[11px]">
        {PIPELINE.map((step, i) => (
          <li key={step} className="flex items-center gap-1.5">
            {i > 0 && (
              <span aria-hidden="true" className="text-white/25">
                →
              </span>
            )}
            <span
              className="camera-visual__step relative overflow-hidden rounded-full border border-white/15 px-2 py-0.5 text-white/70 md:px-2.5"
              style={{ "--step": i } as React.CSSProperties}
            >
              {step}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
};

export default CameraVisual;
