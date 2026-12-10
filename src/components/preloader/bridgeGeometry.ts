/*
 * Geometry for the preloader's bridge illustration, in SVG user units.
 *
 * A shallow stone bridge with three arches (larger in the middle), flared
 * ends and small posts on the deck. Below DECK_LINE it is built from
 * bricks; above it, deck slices are lowered in pairs from both ends until
 * they meet at the centre. Each piece also gets a box, so the scene can
 * draw it as its own small layer that the compositor animates.
 */

export const VIEWBOX = { x: -80, y: 120, width: 1360, height: 300 } as const;
export const WATER_Y = 340;

const LEFT_TIP = 30;
const RIGHT_TIP = 1170;
const TIP_Y = 262;
/** Control point height of the deck's quadratic curve. */
const CREST_CONTROL_Y = 100;
export const CENTER_X = (LEFT_TIP + RIGHT_TIP) / 2;

/** Where the brickwork stops and the deck slices take over. */
export const DECK_LINE = TIP_Y;

/** Height of the deck's top edge at `x` (the quadratic curve, solved for y). */
export const deckY = (x: number) => {
  const t = (x - LEFT_TIP) / (RIGHT_TIP - LEFT_TIP);
  return TIP_Y - 2 * (TIP_Y - CREST_CONTROL_Y) * t * (1 - t);
};

/** Slope angle of the deck at `x`, in degrees, for tilting the posts. */
const deckAngle = (x: number) => {
  const span = RIGHT_TIP - LEFT_TIP;
  const t = (x - LEFT_TIP) / span;
  const slope = (-2 * (TIP_Y - CREST_CONTROL_Y) * (1 - 2 * t)) / span;
  return (Math.atan(slope) * 180) / Math.PI;
};

/** The three arch openings: centre, half-width and rise, springing at y=300. */
const SPRING_Y = 300;
const ARCHES = [
  { cx: 312.5, rx: 97.5, ry: 62 },
  { cx: CENTER_X, rx: 130, ry: 90 },
  { cx: 887.5, rx: 97.5, ry: 62 },
];

/** The full silhouette: deck, three arches, piers and flared ends. */
export const BRIDGE_PATH = [
  `M${LEFT_TIP},${TIP_Y}`,
  `Q${CENTER_X},${CREST_CONTROL_Y} ${RIGHT_TIP},${TIP_Y}`,
  `Q1060,272 1045,${WATER_Y}`,
  ...[...ARCHES].reverse().map(({ cx, rx, ry }) => {
    const [r, l] = [cx + rx, cx - rx];
    return `L${r},${WATER_Y} L${r},${SPRING_Y} A${rx},${ry} 0 0 0 ${l},${SPRING_Y} L${l},${WATER_Y}`;
  }),
  `L155,${WATER_Y} Q140,272 ${LEFT_TIP},${TIP_Y} Z`,
].join(" ");

/**
 * Riverbanks (the pathway to the bridge), running far off screen. Their
 * inner edge follows the bridge's flared ends, so it springs from the bank.
 */
export const BANKS = {
  left: `M-3000,${TIP_Y} L${LEFT_TIP},${TIP_Y} Q140,272 155,${WATER_Y} L-3000,${WATER_Y} Z`,
  right: `M4200,${TIP_Y} L${RIGHT_TIP},${TIP_Y} Q1060,272 1045,${WATER_Y} L4200,${WATER_Y} Z`,
};

/** True if (x, y) is inside an arch opening. */
const inOpening = (x: number, y: number) =>
  ARCHES.some(({ cx, rx, ry }) =>
    y >= SPRING_Y
      ? Math.abs(x - cx) < rx
      : ((x - cx) / rx) ** 2 + ((y - SPRING_Y) / ry) ** 2 < 1,
  );

/** A rectangle in scene units. */
export type Box = { x: number; y: number; width: number; height: number };

/** Positions an HTML layer over `box`, in percent of the scene element. */
export const boxStyle = ({ x, y, width, height }: Box) => ({
  left: `${((x - VIEWBOX.x) / VIEWBOX.width) * 100}%`,
  top: `${((y - VIEWBOX.y) / VIEWBOX.height) * 100}%`,
  width: `${(width / VIEWBOX.width) * 100}%`,
  height: `${(height / VIEWBOX.height) * 100}%`,
});

/** `viewBox` attribute for a box. */
export const viewBoxOf = ({ x, y, width, height }: Box) =>
  `${x} ${y} ${width} ${height}`;

/** Scene units as container-query lengths (the scene is a size container). */
export const unitsToCqh = (units: number) =>
  `${(units / VIEWBOX.height) * 100}cqh`;

const BRICK = { width: 14, height: 5.2, gap: 1.6 };
const BRICK_SPAN = { from: 130, to: 1070 };

/**
 * The running bond as a repeating tile, used for the whole bridge (piers
 * and deck), so it reads as one piece of masonry. One tile is two courses
 * tall: the lower course starts on the grid, the upper one is offset by
 * half a brick.
 */
export const BRICK_TILE = {
  x: BRICK_SPAN.from,
  y: WATER_Y,
  width: BRICK.width,
  height: BRICK.height * 2,
  bricks: [
    { x: 0, y: BRICK.height },
    { x: -BRICK.width / 2, y: 0 },
    { x: BRICK.width / 2, y: 0 },
  ].map(({ x, y }) => ({
    x: x + BRICK.gap / 2,
    y: y + BRICK.gap / 2,
    width: BRICK.width - BRICK.gap,
    height: BRICK.height - BRICK.gap,
  })),
};

/**
 * The brickwork of the piers, from the waterline up to DECK_LINE, laid as
 * short runs of BRICKS_PER_RUN bricks along each course. Each run is a box
 * on the brick grid; the scene fills the bridge silhouette with
 * BRICK_TILE inside it, which draws the bricks and crops them at the
 * arches. (Runs rather than single bricks keep the number of animated
 * layers low.) `order` (0 to 1) is course-major, so the piers rise evenly,
 * bottom course first.
 */
const BRICKS_PER_RUN = 4;
export const BRICK_RUNS = (() => {
  const courses = Math.round((WATER_Y - DECK_LINE) / BRICK.height);
  const runWidth = BRICK.width * BRICKS_PER_RUN;
  const runs: (Box & { order: number })[] = [];
  for (let row = 0; row < courses; row++) {
    const y = WATER_Y - (row + 1) * BRICK.height;
    const offset = row % 2 ? BRICK.width / 2 : 0;
    for (let x = BRICK_SPAN.from - offset; x < BRICK_SPAN.to; x += runWidth) {
      // Skip runs that sit entirely inside an arch opening
      const corners = [x, x + runWidth / 2, x + runWidth].flatMap((cx) => [
        [cx, y],
        [cx, y + BRICK.height],
      ]);
      if (corners.every(([cx, cy]) => inOpening(cx, cy))) continue;
      const along = (x - BRICK_SPAN.from) / (BRICK_SPAN.to - BRICK_SPAN.from);
      runs.push({
        x,
        y,
        width: runWidth,
        height: BRICK.height,
        order: (row + along * 0.6) / courses,
      });
    }
  }
  return runs;
})();

/** Deck slices: vertical strips of the silhouette above the brickwork. */
const SLICE_COUNT = 12;
const SLICE_WIDTH = (RIGHT_TIP - LEFT_TIP) / SLICE_COUNT;
const DECK_TOP = deckY(CENTER_X) - 4;
export const SLICES = Array.from({ length: SLICE_COUNT }, (_, i) => {
  const x = LEFT_TIP + i * SLICE_WIDTH;
  const center = x + SLICE_WIDTH / 2;
  return {
    // Overlaps its neighbours (and the brickwork) a little to hide seams
    box: {
      x: x - 0.5,
      y: DECK_TOP,
      width: SLICE_WIDTH + 1,
      height: DECK_LINE + 1 - DECK_TOP,
    },
    /** Where the crane cable's hook meets the slice. */
    anchor: { x: center, y: deckY(center) },
    /** Pairs are lowered from both ends inwards: 0 for the ends, 5 for the centre. */
    pair: Math.min(i, SLICE_COUNT - 1 - i),
  };
});

/** Small posts on the deck, tilted to follow its curve. */
export const POSTS = [270, 480, 720, 930].map((x) => {
  const y = deckY(x);
  return {
    x,
    y,
    angle: deckAngle(x),
    box: { x: x - 12, y: y - 24, width: 24, height: 28 },
  };
});

/** Layer boxes for the banks and the reflection (wide enough for 4K). */
export const BANK_BOXES = {
  left: { x: -2400, y: TIP_Y, width: 2560, height: WATER_Y - TIP_Y },
  right: { x: 1040, y: TIP_Y, width: 2560, height: WATER_Y - TIP_Y },
};
export const REFLECTION_DEPTH = 76;
export const REFLECTION_BOX = {
  x: -2400,
  y: WATER_Y,
  width: 6000,
  height: REFLECTION_DEPTH,
};

/** Short ripple strokes on the water. */
export const RIPPLES = [
  [120, 362],
  [520, 378],
  [900, 366],
  [300, 394],
  [1080, 390],
].map(([x, y]) => ({ x, y: y - 1, width: 70, height: 2 }));

/** Positions in percent of the scene element (for HTML elements). */
export const topPercent = (y: number) =>
  ((y - VIEWBOX.y) / VIEWBOX.height) * 100;
export const leftPercent = (x: number) =>
  ((x - VIEWBOX.x) / VIEWBOX.width) * 100;

/** Bridge ends in percent of the scene box, for placing the mode icons. */
export const ANCHORS = {
  left: { left: leftPercent(LEFT_TIP - 10), top: topPercent(TIP_Y) },
  right: { left: leftPercent(RIGHT_TIP + 10), top: topPercent(TIP_Y) },
};
