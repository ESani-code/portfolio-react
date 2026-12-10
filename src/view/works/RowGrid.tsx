import { use, type CSSProperties, type ReactNode } from "react";
import { aspectsOf } from "./mediaAspect";
import type { Work } from "./works";

type RowGridProps = {
  works: Work[];
  renderItem: (work: Work, index: number) => ReactNode;
};

/**
 * Even rows of pieces of any shape (a "justified" grid). Each piece is
 * given a width in proportion to its aspect ratio, so portrait and
 * landscape clips share a row at the same height, then the row is
 * stretched to fill the width. It needs only CSS, and adapts to whatever
 * is added to the data:
 * - flex-basis = aspect × target row height (--row, set per breakpoint
 *   and capped by the screen height, so a piece fits on a landscape phone)
 * - flex-grow  = aspect, so a row's pieces stretch while keeping one height
 * - max-width  = MAX_STRETCH × the basis, so a short last row isn't blown
 *   up to full width; it is centred instead
 * A piece wider than the screen (a landscape clip on a phone) simply
 * shrinks to the full width.
 *
 * Suspends while the aspects are measured: wrap it in <Suspense>.
 */
const MAX_STRETCH = 1.6;

const RowGrid = ({ works, renderItem }: RowGridProps) => {
  const aspects = use(aspectsOf(works));

  return (
    <ul className="flex flex-wrap justify-center gap-3 [--row:min(13rem,45svh)] sm:[--row:min(15rem,45svh)] md:gap-4 lg:[--row:min(18rem,45svh)] 2xl:[--row:min(22rem,45svh)]">
      {works.map((work, i) => {
        const aspect = aspects[work.id];
        return (
          <li
            key={work.id}
            className="min-w-0"
            style={
              {
                flexGrow: aspect,
                flexBasis: `calc(${aspect} * var(--row))`,
                maxWidth: `calc(${aspect * MAX_STRETCH} * var(--row))`,
                aspectRatio: aspect,
              } as CSSProperties
            }
          >
            {renderItem(work, i)}
          </li>
        );
      })}
    </ul>
  );
};

/** Placeholder for either grid while the aspects load. */
export const GridSkeleton = ({ count }: { count: number }) => (
  <ul aria-hidden="true" className="flex flex-wrap gap-3 md:gap-4">
    {Array.from({ length: Math.min(count, 6) }, (_, i) => (
      <li
        key={i}
        className="h-52 grow basis-64 animate-pulse rounded-sm bg-secondary-bg sm:h-60 lg:h-72"
      />
    ))}
  </ul>
);

export default RowGrid;
