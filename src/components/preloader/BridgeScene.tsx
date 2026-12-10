import { useId, type CSSProperties, type ReactNode } from "react";
import {
  BANKS,
  BANK_BOXES,
  BRICK_RUNS,
  BRICK_TILE,
  BRIDGE_PATH,
  POSTS,
  REFLECTION_BOX,
  RIPPLES,
  SLICES,
  VIEWBOX,
  WATER_Y,
  boxStyle,
  leftPercent,
  topPercent,
  unitsToCqh,
  viewBoxOf,
  type Box,
} from "./bridgeGeometry";
import { TIMELINE } from "./timeline";

const INK = "#0a0a0a";
/** How far deck slices are lowered from, in scene units. */
const DROP = 130;
/** Hook on the end of each crane cable, in scene units. */
const HOOK = { width: 18, height: 10 };

const { pathway, bricks, deck, complete } = TIMELINE;
const deckDelay = (pair: number) => deck.start + pair * deck.gap;
const brickDelay = (order: number) =>
  bricks.start + order * (bricks.end - bricks.start - bricks.duration);

/** CSS custom properties that drive a piece's keyframe animation. */
const timing = (
  delay: number,
  duration: number,
  extra: Record<string, string> = {},
) =>
  ({
    "--delay": `${delay}s`,
    "--dur": `${duration}s`,
    ...extra,
  }) as CSSProperties;

type LayerProps = {
  box: Box;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

/**
 * One piece of the illustration as its own small HTML layer: a static SVG
 * cropped to `box`. Only the layer's transform and opacity animate (CSS
 * keyframes), which the browser runs on the compositor, so the build
 * stays smooth even while the site is busy loading underneath.
 */
const Layer = ({ box, className = "", style, children }: LayerProps) => (
  <div
    className={`absolute ${className}`}
    style={{ ...boxStyle(box), ...style }}
  >
    <svg
      viewBox={viewBoxOf(box)}
      preserveAspectRatio="none"
      className="block size-full"
      fill={INK}
    >
      {children}
    </svg>
  </div>
);

/**
 * The bridge silhouette filled with the brick bond. Inside a Layer, the
 * layer's box crops it, so each piece shows exactly its own bricks.
 * (Each layer is its own SVG, so each needs its own pattern id.)
 */
const Brickwork = ({ id }: { id: string }) => (
  <>
    <defs>
      <pattern
        id={id}
        patternUnits="userSpaceOnUse"
        x={BRICK_TILE.x}
        y={BRICK_TILE.y}
        width={BRICK_TILE.width}
        height={BRICK_TILE.height}
      >
        {BRICK_TILE.bricks.map((brick) => (
          <rect key={brick.x} {...brick} />
        ))}
      </pattern>
    </defs>
    <path d={BRIDGE_PATH} fill={`url(#${id})`} />
  </>
);

/**
 * The bridge illustration, played on the shared TIMELINE: the banks slide
 * in, brick courses rise into piers, deck slices are lowered on crane
 * cables from both ends, posts pop up and a reflection settles in.
 * Everything is scheduled at mount, so nothing re-renders while it plays.
 *
 * Its parent is a size container: drop distances use cqh / cqw, so they
 * scale with the illustration on every screen.
 */
const BridgeScene = () => {
  // useId can contain characters that break url(#…) references
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const fadeId = `bridge-fade-${uid}`;
  const brickId = `bridge-brick-${uid}`;

  return (
    <div aria-hidden="true" className="absolute inset-0">
      {/* Reflection of the finished bridge: a still copy, faded in once
          it closes, so it costs nothing while the bridge is built */}
      <Layer
        box={REFLECTION_BOX}
        className="pl-anim pl-fade-in"
        style={timing(complete - 0.1, 0.6)}
      >
        <defs>
          <linearGradient
            id={fadeId}
            x1="0"
            x2="0"
            y1={REFLECTION_BOX.y}
            y2={REFLECTION_BOX.y + REFLECTION_BOX.height}
            gradientUnits="userSpaceOnUse"
          >
            <stop
              offset="0"
              style={{ stopColor: "var(--accent-color)", stopOpacity: 0 }}
            />
            <stop
              offset="1"
              style={{ stopColor: "var(--accent-color)", stopOpacity: 1 }}
            />
          </linearGradient>
        </defs>
        <g opacity={0.28} transform={`matrix(1 0 0 -1 0 ${WATER_Y * 2})`}>
          <path d={BANKS.left} />
          <path d={BANKS.right} />
          <path d={BRIDGE_PATH} />
        </g>
        <rect {...REFLECTION_BOX} fill={`url(#${fadeId})`} />
      </Layer>

      {/* The pathway: each bank slides in from its side of the screen */}
      <Layer
        box={BANK_BOXES.left}
        className="pl-anim pl-slide-left"
        style={timing(pathway.start, pathway.duration)}
      >
        <path d={BANKS.left} />
      </Layer>
      <Layer
        box={BANK_BOXES.right}
        className="pl-anim pl-slide-right"
        style={timing(pathway.start, pathway.duration)}
      >
        <path d={BANKS.right} />
      </Layer>

      {/* Piers, laid course by course in short runs of bricks */}
      {BRICK_RUNS.map((run, i) => (
        <Layer
          key={`${run.x},${run.y}`}
          box={run}
          className="pl-anim pl-brick"
          style={timing(brickDelay(run.order), bricks.duration, {
            "--drop": unitsToCqh(-14),
          })}
        >
          <Brickwork id={`${brickId}-run-${i}`} />
        </Layer>
      ))}

      {/* Deck slices, lowered in pairs from both ends to the centre. They
          are filled with the same brick bond as the piers, so the whole
          bridge reads as one piece of masonry. */}
      {SLICES.map((slice, i) => (
        <Layer
          key={slice.box.x}
          box={slice.box}
          className="pl-anim pl-drop"
          style={timing(deckDelay(slice.pair), deck.duration, {
            "--drop": unitsToCqh(-DROP),
          })}
        >
          <Brickwork id={`${brickId}-slice-${i}`} />
        </Layer>
      ))}

      {/* Crane cables: each lowers its slice, then lets go */}
      {SLICES.map((slice) => (
        <div
          key={slice.box.x}
          className="pl-anim pl-drop absolute w-0"
          style={{
            left: `${leftPercent(slice.anchor.x)}%`,
            top: `${topPercent(slice.anchor.y - HOOK.height - 4)}%`,
            ...timing(deckDelay(slice.pair), deck.duration, {
              "--drop": unitsToCqh(-DROP),
            }),
          }}
        >
          <div
            className="pl-anim pl-flash"
            style={timing(deckDelay(slice.pair) - 0.1, deck.duration + 0.45)}
          >
            <span className="absolute bottom-0 left-0 h-[300vh] w-[1.5px] -translate-x-1/2 bg-[#0a0a0a]" />
            <svg
              viewBox={`0 0 ${HOOK.width} ${HOOK.height}`}
              className="absolute top-0 left-0 -translate-x-1/2 overflow-visible"
              style={{
                width: `${(HOOK.width / VIEWBOX.width) * 100}cqw`,
                height: unitsToCqh(HOOK.height),
              }}
              fill="none"
              stroke={INK}
              strokeWidth={1.5}
            >
              <path
                d={`M0,${HOOK.height} L${HOOK.width / 2},0 L${HOOK.width},${HOOK.height}`}
              />
            </svg>
          </div>
        </div>
      ))}

      {/* Posts pop up once the deck closes, outer pair first */}
      {POSTS.map((post, i) => (
        <Layer
          key={post.x}
          box={post.box}
          className="pl-anim pl-pop"
          style={timing(complete + (1.5 - Math.abs(i - 1.5)) * 0.08, 0.35)}
        >
          <rect
            x={post.x - 7}
            y={post.y - 15}
            width={14}
            height={17}
            transform={`rotate(${post.angle} ${post.x} ${post.y})`}
          />
        </Layer>
      ))}

      {/* Waterline draws out from the centre, then ripples drift */}
      <span
        className="pl-anim pl-grow-x absolute -inset-x-[100vw] h-[2px] -translate-y-1/2 bg-[#0a0a0a]"
        style={{
          top: `${topPercent(WATER_Y)}%`,
          ...timing(pathway.start, pathway.duration),
        }}
      />
      {RIPPLES.map((ripple, i) => (
        <span
          key={ripple.x}
          className="preloader-ripple absolute rounded-full bg-[#0a0a0a]/35"
          style={{ ...boxStyle(ripple), animationDelay: `${i * -1.3}s` }}
        />
      ))}
    </div>
  );
};

export default BridgeScene;
