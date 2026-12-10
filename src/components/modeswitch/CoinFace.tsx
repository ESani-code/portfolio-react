import { useId } from "react";
import { CodeXml, PenTool } from "lucide-react";
import type { Mode } from "./coinPose";
import type { SwitchPalette } from "./palette";

type CoinFaceProps = {
  mode: Mode;
  palette: SwitchPalette;
};

const ICONS = { creative: PenTool, developer: CodeXml } as const;
const RIM_TEXT = {
  creative: "Creative mode ✦ Design ✦ Motion ✦ ",
  developer: "Developer mode ✦ Code ✦ Build ✦ ",
} as const;

/** Generic monospace: the face is also drawn as a WebGL texture, where web fonts can't load. */
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const C = 100; // centre of the 200-unit face
const TICKS = Array.from({ length: 60 }, (_, i) => i * 6);

/**
 * One face of the coin, as an SVG: a segmented outer ring, a ticked bezel,
 * the mode's name running round the rim, and its icon in the middle.
 * The CSS coin shows it as is; the WebGL coin rasterises it into a texture,
 * so both renderers share this one drawing.
 */
const CoinFace = ({ mode, palette }: CoinFaceProps) => {
  const Icon = ICONS[mode];
  // useId can contain characters that break url(#…) references
  const rimId = `coin-rim-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const ink = palette.engraving;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 200"
      width="1024"
      height="1024"
      className="block size-full"
      aria-hidden="true"
    >
      <circle cx={C} cy={C} r={100} fill={palette.coin} />

      {/* Outer ring, in four segments */}
      <circle
        cx={C}
        cy={C}
        r={93}
        fill="none"
        stroke={ink}
        strokeWidth={3}
        strokeDasharray="134 12"
        strokeDashoffset={-6}
      />

      {/* Bezel ticks, every fifth one longer */}
      {TICKS.map((deg) => (
        <line
          key={deg}
          x1={C}
          y1={C - 87}
          x2={C}
          y2={C - (deg % 30 === 0 ? 80 : 83.5)}
          stroke={ink}
          strokeWidth={deg % 30 === 0 ? 1.6 : 0.8}
          transform={`rotate(${deg} ${C} ${C})`}
        />
      ))}
      <circle cx={C} cy={C} r={77} fill="none" stroke={ink} strokeWidth={0.8} />

      {/* The mode's name, running round the rim */}
      <path id={rimId} d={`M${C} ${C - 66} a66 66 0 1 1 -0.01 0`} fill="none" />
      <text
        fill={ink}
        fontFamily={MONO}
        fontSize={8.5}
        fontWeight={700}
        letterSpacing={1}
      >
        <textPath href={`#${rimId}`} textLength={2 * Math.PI * 66 - 4}>
          {RIM_TEXT[mode].toUpperCase()}
        </textPath>
      </text>
      <circle cx={C} cy={C} r={55} fill="none" stroke={ink} strokeWidth={0.8} />

      {/* Marks either side of the icon */}
      {[C - 42, C + 42].map((x) => (
        <path
          key={x}
          d={`M${x - 4} ${C}h8M${x} ${C - 4}v8`}
          stroke={ink}
          strokeWidth={1.4}
        />
      ))}

      <Icon
        x={C - 30}
        y={C - 30}
        width={60}
        height={60}
        color={ink}
        strokeWidth={2}
      />
    </svg>
  );
};

export default CoinFace;
