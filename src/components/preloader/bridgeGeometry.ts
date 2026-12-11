/*
 * Geometry for the preloader's bridge illustration, in SVG user units.
 *
 * A classic stone viaduct: three equal semicircular arches on square
 * piers (each with a plinth at the waterline), vertical ends, a flat deck
 * with an overhanging slab, and a balustrade of posts and balusters on
 * top. Below DECK_LINE it is built from bricks; above it, deck slices are
 * lowered in pairs from both ends until they meet at the centre; then the
 * railing pops up. Each piece also gets a box, so the scene can draw it as
 * its own small layer that the compositor animates.
 */

/** Cropped close around the bridge, so it stays large on narrow screens. */
export const VIEWBOX = { x: 120, y: 120, width: 960, height: 300 } as const;
export const WATER_Y = 340;

/** Arches and piers, left to right. Everything else is derived from these. */
const ARCH_RADIUS = 66;
const PIER_WIDTH = 44;
const END_PIER_WIDTH = 40;
/** Where the arches spring from the piers. */
const SPRING_Y = 244;
/** The wider footing at the bottom of every pier. */
const PLINTH = { height: 14, out: 4 };
const PLINTH_TOP = WATER_Y - PLINTH.height;
/** Top of the masonry under the deck slab. */
const BODY_TOP = 162;
/** The deck slab, overhanging the masonry on both ends. */
const SLAB = { height: 10, overhang: 6 };
const DECK_TOP = BODY_TOP - SLAB.height;

const CENTER_X = 600;
const BRIDGE_WIDTH = 3 * ARCH_RADIUS * 2 + 2 * PIER_WIDTH + 2 * END_PIER_WIDTH;
const LEFT = CENTER_X - BRIDGE_WIDTH / 2;
const RIGHT = CENTER_X + BRIDGE_WIDTH / 2;

/** Pier spans [x0, x1], left to right. */
const PIERS = (() => {
  const widths = [END_PIER_WIDTH, PIER_WIDTH, PIER_WIDTH, END_PIER_WIDTH];
  let x = LEFT;
  return widths.map((width) => {
    const pier = { x0: x, x1: x + width };
    x += width + ARCH_RADIUS * 2;
    return pier;
  });
})();

/** The arch openings between neighbouring piers. */
const ARCHES = PIERS.slice(1).map((pier, i) => ({
  left: PIERS[i].x1,
  right: pier.x0,
  cx: (PIERS[i].x1 + pier.x0) / 2,
}));

/** Where the brickwork stops and the deck slices take over (below the crowns). */
export const DECK_LINE = 220;

/** The silhouette: slab, masonry, three arches and the pier plinths. */
export const BRIDGE_PATH = [
  `M${LEFT - SLAB.overhang},${DECK_TOP}`,
  `H${RIGHT + SLAB.overhang} V${BODY_TOP} H${RIGHT}`,
  `V${PLINTH_TOP} H${RIGHT + PLINTH.out} V${WATER_Y}`,
  ...[...ARCHES]
    .reverse()
    .map(
      ({ left, right }) =>
        `H${right - PLINTH.out} V${PLINTH_TOP} H${right} V${SPRING_Y}` +
        ` A${ARCH_RADIUS},${ARCH_RADIUS} 0 0 0 ${left},${SPRING_Y}` +
        ` V${PLINTH_TOP} H${left + PLINTH.out} V${WATER_Y}`,
    ),
  `H${LEFT - PLINTH.out} V${PLINTH_TOP} H${LEFT} V${BODY_TOP}`,
  `H${LEFT - SLAB.overhang} Z`,
].join(" ");

/**
 * The banks (the pathway to the bridge), running far off screen. Their top
 * is level with the deck, so the road runs straight across from one bank
 * to the other; they meet the bridge at its end piers.
 */
const BANK_Y = DECK_TOP;
export const BANKS = {
  left: `M-3000,${BANK_Y} H${LEFT} V${WATER_Y} H-3000 Z`,
  right: `M4200,${BANK_Y} H${RIGHT} V${WATER_Y} H4200 Z`,
};

/** True if (x, y) is inside an arch opening. */
const inOpening = (x: number, y: number) =>
  ARCHES.some(({ cx }) => {
    if (y >= PLINTH_TOP) return Math.abs(x - cx) < ARCH_RADIUS - PLINTH.out;
    if (y >= SPRING_Y) return Math.abs(x - cx) < ARCH_RADIUS;
    return Math.hypot(x - cx, y - SPRING_Y) < ARCH_RADIUS;
  });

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
const BRICK_SPAN = { from: LEFT - PLINTH.out, to: RIGHT + PLINTH.out };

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

/** The solid deck slab, drawn over the brickwork inside the deck slices. */
export const DECK_SLAB: Box = {
  x: LEFT - SLAB.overhang,
  y: DECK_TOP,
  width: BRIDGE_WIDTH + SLAB.overhang * 2,
  height: SLAB.height,
};

/** Deck slices: vertical strips of the silhouette above the brickwork. */
const SLICE_COUNT = 12;
const SLICE_WIDTH = DECK_SLAB.width / SLICE_COUNT;
export const SLICES = Array.from({ length: SLICE_COUNT }, (_, i) => {
  const x = DECK_SLAB.x + i * SLICE_WIDTH;
  return {
    // Overlaps its neighbours (and the brickwork) a little to hide seams
    box: {
      x: x - 0.5,
      y: DECK_TOP,
      width: SLICE_WIDTH + 1,
      height: DECK_LINE + 1 - DECK_TOP,
    },
    /** Where the crane cable's hook meets the slice. */
    anchor: { x: x + SLICE_WIDTH / 2, y: DECK_TOP },
    /** Pairs are lowered from both ends inwards: 0 for the ends, 5 for the centre. */
    pair: Math.min(i, SLICE_COUNT - 1 - i),
  };
});

/**
 * The balustrade on the deck: evenly spaced posts with caps, and between
 * each pair a bay of balusters under a top rail. `rank` counts from the
 * ends (0) to the centre, so the railing can pop up outer pieces first.
 */
const POST = { count: 9, width: 10, height: 22, cap: { width: 14, height: 4 } };
const RAIL = { height: 18, thickness: 4 };
const BALUSTER = { width: 3, pitch: 8 };

const rect = ({ x, y, width, height }: Box) =>
  `M${x},${y} h${width} v${height} h${-width} Z`;

const postXs = Array.from({ length: POST.count }, (_, i) => {
  const first = DECK_SLAB.x + POST.cap.width / 2;
  const last = DECK_SLAB.x + DECK_SLAB.width - POST.cap.width / 2;
  return first + ((last - first) * i) / (POST.count - 1);
});
const centerRank = (i: number, count: number) =>
  (count - 1) / 2 - Math.abs(i - (count - 1) / 2);

const posts = postXs.map((x, i) => {
  const top = DECK_TOP - POST.height;
  return {
    rank: centerRank(i, POST.count),
    shapes: [
      { x: x - POST.width / 2, y: top, width: POST.width, height: POST.height },
      {
        x: x - POST.cap.width / 2,
        y: top - POST.cap.height,
        width: POST.cap.width,
        height: POST.cap.height,
      },
    ],
    box: {
      x: x - POST.cap.width / 2,
      y: top - POST.cap.height,
      width: POST.cap.width,
      height: POST.height + POST.cap.height + 1,
    },
  };
});

const bays = postXs.slice(1).map((right, i) => {
  const from = postXs[i] + POST.width / 2;
  const to = right - POST.width / 2;
  const top = DECK_TOP - RAIL.height;
  const count = Math.floor((to - from) / BALUSTER.pitch);
  const spacing = (to - from) / count;
  return {
    rank: centerRank(i, POST.count - 1),
    shapes: [
      { x: from, y: top, width: to - from, height: RAIL.thickness },
      ...Array.from({ length: count }, (_, b) => ({
        x: from + spacing * (b + 0.5) - BALUSTER.width / 2,
        y: top,
        width: BALUSTER.width,
        height: RAIL.height,
      })),
    ],
    box: {
      x: from - 0.5,
      y: top,
      width: to - from + 1,
      height: RAIL.height + 1,
    },
  };
});

export const RAILING = {
  pieces: [
    ...posts.map((post) => ({
      ...post,
      path: post.shapes.map(rect).join(" "),
    })),
    ...bays.map((bay) => ({ ...bay, path: bay.shapes.map(rect).join(" ") })),
  ].map(({ rank, box, path }) => ({ rank, box, path })),
  /** The whole railing as one path (for the reflection). */
  path: [...posts, ...bays].flatMap((p) => p.shapes.map(rect)).join(" "),
  maxRank: (POST.count - 1) / 2,
};

/** Layer boxes for the banks and the reflection (wide enough for 4K). */
export const BANK_BOXES = {
  left: {
    x: -2400,
    y: BANK_Y,
    width: LEFT + 2400 + 1,
    height: WATER_Y - BANK_Y,
  },
  right: {
    x: RIGHT - 1,
    y: BANK_Y,
    width: 2560,
    height: WATER_Y - BANK_Y,
  },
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
  [180, 362],
  [520, 378],
  [900, 366],
  [330, 394],
  [990, 390],
].map(([x, y]) => ({ x, y: y - 1, width: 70, height: 2 }));

/** Positions in percent of the scene element (for HTML elements). */
export const topPercent = (y: number) =>
  ((y - VIEWBOX.y) / VIEWBOX.height) * 100;
export const leftPercent = (x: number) =>
  ((x - VIEWBOX.x) / VIEWBOX.width) * 100;

/** Where the mode icons stand: on each bank, a little out from the bridge. */
const ICON_OFFSET = 80;
export const ANCHORS = {
  left: { left: leftPercent(LEFT - ICON_OFFSET), top: topPercent(BANK_Y) },
  right: { left: leftPercent(RIGHT + ICON_OFFSET), top: topPercent(BANK_Y) },
};
