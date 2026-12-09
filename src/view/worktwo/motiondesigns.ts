/** Grid cells a card spans on tablet/desktop (3-column grid). */
export type BentoSpan = "1" | "2";
export type BentoRotate = "-rotate-3" | "rotate-3";

type motionDesigType = {
  title: string;
  tools: string;
  href: string;
  colSpan: BentoSpan;
  rowSpan: BentoSpan;
  hoverRotate: BentoRotate;
  thumbnail?: string;
  alt?: string;
};

// Every card opens the works archive, pre-filtered to motion design
const href = "/works?filter=motion";

export const motionDesigns: motionDesigType[] = [
  {
    title: "First Work",
    tools: "Blender, After Effects",
    href: href,
    colSpan: "1",
    rowSpan: "2",
    hoverRotate: "-rotate-3",
    thumbnail:
      "https://res.cloudinary.com/don03rsnm/image/upload/v1790212709/vlcsnap-2026-09-24-02h18m22s283_pd0pbw.jpg",
    alt: "Monalisa Illustration",
  },
  {
    title: "First Work",
    tools: "Blender, After Effects",
    href: href,
    colSpan: "1",
    rowSpan: "1",
    hoverRotate: "-rotate-3",
    thumbnail:
      "https://res.cloudinary.com/don03rsnm/image/upload/v1790212504/vlcsnap-2026-09-24-02h14m58s654_jdmb9o.jpg",
    alt: "Devspace",
  },
  {
    title: "First Work",
    tools: "Blender, After Effects",
    href: href,
    colSpan: "1",
    rowSpan: "1",
    hoverRotate: "rotate-3",
    thumbnail:
      "https://res.cloudinary.com/don03rsnm/image/upload/v1790212537/vlcsnap-2026-09-24-02h15m31s975_eaezok.jpg",
    alt: "Pinterest Work",
  },
  {
    title: "First Work",
    tools: "Blender, After Effects",
    href: href,
    colSpan: "1",
    rowSpan: "1",
    hoverRotate: "rotate-3",
    thumbnail:
      "https://res.cloudinary.com/don03rsnm/image/upload/v1790212459/vlcsnap-2026-09-24-02h14m14s039_ajh1pj.jpg",
    alt: "Gemini Personal Project",
  },
  {
    title: "First Work",
    tools: "Blender, After Effects",
    href: href,
    colSpan: "1",
    rowSpan: "2",
    hoverRotate: "rotate-3",
    thumbnail:
      "https://res.cloudinary.com/don03rsnm/image/upload/v1790212309/vlcsnap-2026-09-24-02h10m40s654_avmx4x.jpg",
    alt: "CUFS Conference",
  },
  {
    title: "First Work",
    tools: "Blender, After Effects",
    href: href,
    colSpan: "2",
    rowSpan: "1",
    hoverRotate: "rotate-3",
    thumbnail:
      "https://res.cloudinary.com/don03rsnm/image/upload/v1790212413/vlcsnap-2026-09-24-02h13m29s435_qi6txo.jpg",
    alt: "Chowcheck Intro Video",
  },
  {
    title: "First Work",
    tools: "Blender, After Effects",
    href: href,
    colSpan: "2",
    rowSpan: "1",
    hoverRotate: "rotate-3",
    thumbnail:
      "https://res.cloudinary.com/don03rsnm/image/upload/v1790212537/vlcsnap-2026-09-24-02h15m31s975_eaezok.jpg",
    alt: "Pinterest Work",
  },
  {
    title: "View more",
    tools: "Moreeee",
    href: "/works",
    colSpan: "1",
    rowSpan: "1",
    hoverRotate: "rotate-3",
    thumbnail:
      "https://res.cloudinary.com/don03rsnm/image/upload/v1790212709/vlcsnap-2026-09-24-02h18m22s283_pd0pbw.jpg",
    alt: "Monalisa Illustration",
  },
];
