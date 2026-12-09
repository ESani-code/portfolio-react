/**
 * Developer-side profile: the single source for the Developer About
 * section. Edit content here; the code editor files are generated from it
 * (see aboutFiles.ts), so layout code never needs touching.
 *
 * Only technical roles belong here; creative roles live in experience.ts.
 */

export type DevRole = {
  company: string;
  role: string;
  type: "Internship" | "Freelance" | "Full-time" | "Contract";
  location: string;
  /** Display dates, e.g. "Mar 2026". `end: null` means ongoing. */
  start: string;
  end: string | null;
  highlights: string[];
  stack: string[];
  link?: string;
};

export type Education = {
  school: string;
  degree: string;
  location: string;
  start: number;
  end: number;
};

export type Certification = {
  name: string;
  issuer: string;
  issued: string;
  /** Add from LinkedIn ("Show credential") to make the entry a link. */
  credentialUrl?: string;
  credentialId?: string;
};

export const bio = {
  name: "Emmanuel Sani",
  tagline: "Front-end developer & software engineer",
  summary:
    "Computer Engineering student who builds fast, accessible and type-safe interfaces with React and TypeScript. I care about clean component architecture, performance across every device, and the small details that make an interface feel right.",
  now: [
    "Freelance front-end developer",
    "Final-year Computer Engineering student at Covenant University",
  ],
  stack: ["React", "TypeScript", "Tailwind CSS", "Node.js", "Vite"],
};

export const roles: DevRole[] = [
  {
    company: "Freelance",
    role: "Front-end Developer",
    type: "Freelance",
    location: "Remote",
    start: "2025",
    end: null,
    highlights: [
      "Designing and building responsive, animated websites and web apps from brief to deployment.",
      "Component-driven React and TypeScript codebases, tuned for performance on phones and laptops.",
    ],
    stack: ["React", "TypeScript", "Tailwind CSS", "Vite", "GSAP"],
  },
  {
    company: "Genitoom Consulting Limited",
    role: "Front-end Developer Intern",
    type: "Internship",
    location: "Lagos, Nigeria",
    start: "Mar 2026",
    end: "Aug 2026",
    highlights: [
      "Built a type-safe weather dashboard: geocoding, forecast and air-quality APIs fetched in parallel, validated with Zod and cached with TanStack Query.",
      "Built a Kanban task manager with drag-and-drop reordering (dnd-kit) and a single Zustand store.",
      "Built a live Markdown editor with GitHub-flavoured Markdown, synced scrolling and import / export.",
      "Prototyped an ESP32-CAM AI camera that describes scenes with a multimodal model and archives captures to a Telegram bot.",
    ],
    stack: [
      "React",
      "TypeScript",
      "Tailwind CSS",
      "TanStack Query",
      "Zod",
      "Zustand",
    ],
    link: "https://www.genitoom.com",
  },
];

export const education: Education[] = [
  {
    school: "Covenant University",
    degree: "B.Eng. Computer Engineering",
    location: "Ota, Nigeria",
    start: 2022,
    end: 2027,
  },
];

export const certifications: Certification[] = [
  {
    name: "Autodesk Certified Professional: AutoCAD",
    issuer: "Autodesk",
    issued: "Jun 2024",
  },
  {
    name: "Engineering Drawing with Fusion 360",
    issuer: "Autodesk",
    issued: "Jun 2024",
  },
  {
    name: "CCNA: Introduction to Networks",
    issuer: "Cisco",
    issued: "Jun 2024",
  },
  {
    name: "Prompt Engineering (LLM)",
    issuer: "OBTranslate",
    issued: "Feb 2024",
  },
  {
    name: "IT Essentials",
    issuer: "Cisco",
    issued: "Aug 2023",
  },
];
