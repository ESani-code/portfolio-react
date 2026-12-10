/** Grid lines across the screen, bowed outward like a lens (reference). */
const LINES = 12;
const BULGE = 0.14;

const grid = Array.from({ length: LINES - 1 }, (_, i) => {
  const at = ((i + 1) / LINES) * 100;
  const bow = (at - 50) * BULGE;
  return [
    `M${at} 0Q${at + bow} 50 ${at} 100`,
    `M0 ${at}Q50 ${at + bow} 100 ${at}`,
  ];
}).flat();

/** "+" marks scattered over the field, in % of the screen. */
const MARKS = [
  [14, 22],
  [86, 18],
  [8, 64],
  [92, 72],
  [30, 88],
  [70, 10],
] as const;

/**
 * The switch screen's backdrop: a lens-warped grid and "+" marks, drawn in
 * the screen's ink colour. Static, so it costs nothing per frame.
 */
const Backdrop = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0">
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="absolute inset-0 size-full opacity-[0.16]"
    >
      {grid.map((d) => (
        <path
          key={d}
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
    {MARKS.map(([x, y]) => (
      <span
        key={`${x}-${y}`}
        className="absolute font-mono text-sm leading-none opacity-60"
        style={{ left: `${x}%`, top: `${y}%` }}
      >
        +
      </span>
    ))}
  </div>
);

export default Backdrop;
