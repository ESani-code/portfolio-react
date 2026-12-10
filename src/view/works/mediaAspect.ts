import { cloudinary, cloudinaryPoster } from "../../lib/utils";
import type { Work } from "./works";

/** Used when a file can't be measured (offline, missing asset). */
const FALLBACK_ASPECT = 16 / 9;

/** One measurement per file, shared by every grid that shows it. */
const measured = new Map<string, Promise<number>>();

/**
 * Width ÷ height of a work, read from a tiny (~1 kB) still of the file, so
 * a new piece needs no dimensions in the data. A work's own `aspect` wins.
 */
const measureAspect = (work: Work): Promise<number> => {
  if (work.aspect) return Promise.resolve(work.aspect);

  let aspect = measured.get(work.src);
  if (!aspect) {
    const probe =
      work.kind === "video"
        ? cloudinaryPoster(work.src, 120)
        : cloudinary(work.src, "w_120,c_limit,q_auto,f_auto");
    aspect = new Promise<number>((resolve) => {
      const img = new Image();
      img.onload = () =>
        resolve(img.naturalWidth / img.naturalHeight || FALLBACK_ASPECT);
      img.onerror = () => resolve(FALLBACK_ASPECT);
      img.src = probe;
    });
    measured.set(work.src, aspect);
  }
  return aspect;
};

const batches = new Map<string, Promise<Record<string, number>>>();

/**
 * The aspects of a list of works, keyed by id. The promise is cached per
 * list, so it can be passed to React's `use()` across renders.
 */
export const aspectsOf = (works: Work[]) => {
  const key = works.map((w) => w.id).join("|");
  let batch = batches.get(key);
  if (!batch) {
    batch = Promise.all(works.map(measureAspect)).then((list) =>
      Object.fromEntries(works.map((w, i) => [w.id, list[i]])),
    );
    batches.set(key, batch);
  }
  return batch;
};
