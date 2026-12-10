export type WorkCategory = "graphics" | "motion";

export type Work = {
  id: string;
  title: string;
  category: WorkCategory;
  /** Cloudinary URL. Images get resized/compressed automatically at render time. */
  src: string;
  kind: "image" | "video";
  /**
   * Width ÷ height. Optional: when left out it is measured from the file
   * itself, so portrait and landscape pieces lay out correctly on their own.
   */
  aspect?: number;
};

/**
 * The sections of the works page, in order. `layout` picks the grid:
 * "masonry" stacks pieces in columns at their natural height (stills);
 * "rows" fits pieces of any shape into even rows (videos: portrait and
 * landscape clips sit side by side without cropping).
 */
export const sections: {
  id: WorkCategory;
  label: string;
  /** Element id, so the section can be linked to (/works#motion-design). */
  anchor: string;
  layout: "masonry" | "rows";
}[] = [
  {
    id: "graphics",
    label: "Graphic Design",
    anchor: "graphic-design",
    layout: "masonry",
  },
  {
    id: "motion",
    label: "Motion Design",
    anchor: "motion-design",
    layout: "rows",
  },
];

export const categoryLabel: Record<WorkCategory, string> = {
  graphics: "Graphic Design",
  motion: "Motion Design",
};

const CDN = "https://res.cloudinary.com/don03rsnm";

const graphic = (id: string, title: string, path: string): Work => ({
  id,
  title,
  category: "graphics",
  kind: "image",
  src: `${CDN}/image/upload/${path}`,
});

const clip = (id: string, title: string, path: string): Work => ({
  id,
  title,
  category: "motion",
  kind: "video",
  src: `${CDN}/video/upload/${path}`,
});

// TODO(Emmanuel): give the generic titles ("Graphic 01", "Motion 01"…) their real project names.
export const works: Work[] = [
  // ── Graphic design ─────────────────────────────────────────────
  graphic(
    "g-departure",
    "Welcome to Departure Service",
    "v1776105247/Welcome_to_Departure_Service_rxvulw.png",
  ),
  graphic(
    "g-chaplaincy",
    "IT Chaplaincy General Meeting",
    "v1776104555/IT_Chaplaincy_General_Meeting_V2_uro67l.png",
  ),
  graphic(
    "g-school",
    "Welcome Back to School",
    "v1787855243/Welcome_Back_to_School_2_npwzgr.png",
  ),
  graphic(
    "g-launch",
    "Website Launch",
    "v1787855233/Website_Launch_V2_vlfsyb.png",
  ),
  graphic("g-export-1", "Graphic 01", "v1787336142/Export_rpaktx.png"),
  graphic("g-export-2", "Graphic 02", "v1787336118/Export_2_b2h9ga.png"),
  graphic("g-founders", "Founders' Day", "v1767357749/Founders_Day_uh6u7l.png"),
  graphic("g-christmas", "Christmas", "v1767356310/Christmas_bwqjfn.png"),
  graphic(
    "g-newyear-4",
    "Happy New Year",
    "v1767356404/Happy_New_Year_V4_dl6ubc.png",
  ),
  graphic("g-newyear-2", "New Year", "v1767356259/New_Year_V2_zienir.png"),
  graphic("g-gwork12", "Graphic 03", "v1767571873/gwork12_fvw8qq.jpg"),
  graphic("g-concept", "Concept", "v1767356213/Concept1_lk01cc.png"),
  graphic("g-export-4", "Graphic 04", "v1767356193/Export4_wfztwp.png"),
  graphic("g-gwork1", "Graphic 05", "v1758123139/gwork1.png"),
  graphic("g-gwork2", "Graphic 06", "v1758123120/gwork2.png"),
  graphic("g-gwork3", "Graphic 07", "v1758123141/gwork3.png"),
  graphic("g-gwork5", "Graphic 08", "v1758126474/gwork5.png"),
  graphic("g-gwork6", "Graphic 09", "v1758123134/gwork6.jpg"),
  graphic("g-gwork7", "Graphic 10", "v1758123213/gwork7.jpg"),
  graphic("g-gwork8", "Graphic 11", "v1758123145/gwork8.jpg"),

  // ── Motion design ──────────────────────────────────────────────
  // Add a clip here and the grid fits it in, portrait or landscape.
  clip("m-final-v3", "Motion 01", "v1781129101/Final_V3_qupmll.mp4"),
  clip("m-vid1", "Motion 02", "v1757175155/vid1.mp4"),
  clip("m-vid2", "Motion 03", "v1757175168/vid2.mp4"),
  clip("m-vid7", "Motion 04", "v1757174980/vid7.mp4"),
  clip(
    "m-gemini",
    "Gemini Motion Design",
    "v1773261623/Gemini_Motion_Design.mp4",
  ),
  clip("m-1080", "Motion 05", "v1778201858/1080_Compressed_rfctuf.mp4"),
  clip(
    "m-final-1080",
    "Motion 06",
    "v1776104327/Final_1080P_Compressed_kd9jrc.mp4",
  ),
  clip("m-vid3", "Motion 07", "v1757175012/vid3.mp4"),
  clip("m-vid6", "Motion 08", "v1757174883/vid6.mp4"),
  clip("m-vid5", "Motion 09", "v1757175022/vid5.mp4"),
  clip(
    "m-ChowCheck",
    "ChowCheck Motion Ad",
    "v1787336035/Final_V2_Compressed_rxhdkf.mp4",
  ),
];
