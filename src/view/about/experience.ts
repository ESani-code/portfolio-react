/**
 * Creative experience, shown as a timeline in the Creative About section.
 * Ordered newest first and grouped by `year` (the heading on the timeline).
 * `end: null` means the role is ongoing ("Present").
 */
export type Experience = {
  org: string;
  role: string;
  /** Display dates, e.g. "Sep 2026". `start: null` hides the start. */
  start: string | null;
  end: string | null;
  summary: string;
  year: string;
};

export const experience: Experience[] = [
  {
    year: "2026",
    org: "CUCM",
    role: "Assistant Head 1",
    start: "Sep 2026",
    end: null,
    summary:
      "Leading the CUCM team and its creative direction, after serving as Graphics Head.",
  },
  {
    year: "2026",
    org: "Monirates",
    role: "Designer",
    start: "Jun 2026",
    end: null,
    summary: "Developing visuals & design solutions for the Fintech brand.",
  },
  {
    year: "2026",
    org: "CUFS",
    role: "Graphics Designer & Motion Designer",
    start: "Jul 2026",
    end: null,
    summary: "Designed graphics and motion pieces for CUFS.",
  },
  {
    year: "2025",
    org: "CUCM",
    role: "Graphics Team Head",
    start: "Sep 2025",
    end: "Mar 2026",
    summary:
      "Crafted Spirit-led visuals that spread God's message on campus and social media.",
  },
  {
    year: "2025",
    org: "TEDx",
    role: "Design Team Member",
    start: "Sep 2025",
    end: null,
    summary: "Organising and executing design projects for the TEDx events.",
  },
  {
    year: "2024",
    org: "Freelance",
    role: "Graphic Designer, Motion Graphics & Video Editing",
    start: "2024",
    end: null,
    summary:
      "Working on graphic design and motion design projects for clients.",
  },
  {
    year: "2024",
    org: "HSL",
    role: "Graphic Designer",
    start: "Oct 2024",
    end: "Jul 2025",
    summary: "Worked on graphic design projects for the start-up community.",
  },
  {
    year: "2024",
    org: "Soundclaz",
    role: "Graphics Designer",
    start: "Apr 2024",
    end: "Apr 2025",
    summary:
      "Created custom graphics for clients and businesses, focusing on unique designs that meet their specific needs.",
  },
];
