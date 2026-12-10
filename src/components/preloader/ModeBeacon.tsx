import type { CSSProperties } from "react";
import type { LucideIcon } from "lucide-react";
import { TIMELINE } from "./timeline";

type ModeBeaconProps = {
  /** Accessible name, e.g. "Creative mode". */
  label: string;
  Icon: LucideIcon;
  /** Position in percent of the scene box (the bridge end). */
  position: { left: number; top: number };
  /** Entrance order, so the two ends arrive one after the other. */
  order: number;
};

const { icons, complete } = TIMELINE;

/**
 * A mode's icon standing on its bank at one end of the bridge: a black
 * badge on a short post, sized with the scene (cqw) so it always fits.
 * It rises in once the pathway is down, before construction starts, and
 * pulses when the bridge closes.
 */
const ModeBeacon = ({ label, Icon, position, order }: ModeBeaconProps) => (
  <div
    role="img"
    aria-label={label}
    className="absolute -translate-x-1/2 -translate-y-full"
    style={{ left: `${position.left}%`, top: `${position.top}%` }}
  >
    <div
      className="pl-anim pl-rise flex flex-col items-center"
      style={
        {
          "--delay": `${icons.start + order * 0.12}s`,
          "--dur": `${icons.duration}s`,
        } as CSSProperties
      }
    >
      <span
        className="pl-anim pl-pulse grid size-[clamp(1.5rem,5.5cqw,4rem)] place-items-center rounded-full bg-[#0a0a0a] text-accent-color"
        style={
          { "--delay": `${complete + 0.1}s`, "--dur": "0.5s" } as CSSProperties
        }
      >
        <Icon aria-hidden="true" className="size-1/2" strokeWidth={2.25} />
      </span>
      <span
        aria-hidden="true"
        className="h-[1.2cqw] w-[max(2px,0.25cqw)] bg-[#0a0a0a]"
      />
    </div>
  </div>
);

export default ModeBeacon;
