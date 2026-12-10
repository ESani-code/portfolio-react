import { use, type ReactNode } from "react";
import { aspectsOf } from "./mediaAspect";
import type { Work } from "./works";

type MasonryGridProps = {
  works: Work[];
  renderItem: (work: Work, index: number) => ReactNode;
};

/**
 * Pieces stacked in columns at their natural height (CSS columns: no
 * layout JS, cheap on phones). Each box takes its piece's measured shape
 * before the image arrives, so nothing below jumps as images load.
 *
 * Suspends while the aspects are measured: wrap it in <Suspense>.
 */
const MasonryGrid = ({ works, renderItem }: MasonryGridProps) => {
  const aspects = use(aspectsOf(works));

  return (
    <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3 2xl:columns-4">
      {works.map((work, i) => (
        <li
          key={work.id}
          className="mb-4 break-inside-avoid"
          style={{ aspectRatio: aspects[work.id] }}
        >
          {renderItem(work, i)}
        </li>
      ))}
    </ul>
  );
};

export default MasonryGrid;
