import markdownEditor from "../../assets/projects/markdown-editor.webp";
import markdownEditorSmall from "../../assets/projects/markdown-editor-800.webp";
import taskManager from "../../assets/projects/task-manager.webp";
import taskManagerSmall from "../../assets/projects/task-manager-800.webp";
import weather from "../../assets/projects/weather-tracking.webp";
import weatherSmall from "../../assets/projects/weather-tracking-800.webp";

/**
 * Developer projects: the single source for the Developer Projects section.
 * `featuredProjects` are told as case studies; `archiveProjects` sit in
 * the compact index below them. Newest / strongest first.
 */

export type ProjectLinks = {
  live?: string;
  code?: string;
};

/** A screenshot shown in a browser frame, at 1600 and 800 px wide. */
type ImageMedia = {
  kind: "image";
  src: string;
  srcSmall: string;
  /** Pixel size of `src`, so the frame reserves the right space. */
  width: number;
  height: number;
  alt: string;
  /** Address shown in the frame's URL bar. */
  url: string;
};

/** A visual drawn in code, for work without a screen to capture. */
type VisualMedia = { kind: "camera" };

export type FeaturedProject = {
  title: string;
  /** Where and how it was built, e.g. "Genitoom · Internship". */
  context: string;
  year: string;
  summary: string;
  highlights: string[];
  stack: string[];
  links: ProjectLinks;
  media: ImageMedia | VisualMedia;
};

export type ArchiveProject = {
  title: string;
  year: string;
  description: string;
  stack: string[];
  links: ProjectLinks;
};

const GITHUB = "https://github.com/ESani-code";

export const featuredProjects: FeaturedProject[] = [
  {
    title: "Weather Tracking",
    context: "Genitoom · Internship",
    year: "2026",
    summary:
      "A type-safe weather dashboard: search any city or click the map for current conditions, a 24-hour outlook, a 7-day forecast and a full air-quality breakdown.",
    highlights: [
      "Geocoding, forecast and air-quality APIs chained into one pipeline, with forecast and air quality fetched in parallel.",
      "Every API response validated at runtime with Zod, so a changed payload shows an error state instead of wrong data.",
      "Caching, background refetching and loading states handled by TanStack Query.",
      "Interactive MapLibre map with weather overlay layers as a second way to pick a location.",
    ],
    stack: [
      "React 19",
      "TypeScript",
      "TanStack Query",
      "Zod",
      "MapLibre",
      "Tailwind CSS",
    ],
    links: {
      live: "https://weather-tracking-demo.vercel.app",
      code: `${GITHUB}/Weather-Tracking`,
    },
    media: {
      kind: "image",
      src: weather,
      srcSmall: weatherSmall,
      width: 1600,
      height: 772,
      alt: "Weather Tracking dashboard with a dark map, current weather, daily forecast and air pollution panels",
      url: "weather-tracking-demo.vercel.app",
    },
  },
  {
    title: "Task Manager",
    context: "Genitoom · Internship",
    year: "2026",
    summary:
      "A Kanban board for organising work: tasks move across On Going, Paused, Upcoming and Completed columns, each with a live count.",
    highlights: [
      "Drag-and-drop reordering within and across columns with dnd-kit.",
      "One Zustand store as the single source of truth, persisted so the board survives a reload.",
      "Create, edit inline or in a modal, delete, and filter by status.",
    ],
    stack: [
      "React",
      "TypeScript",
      "dnd-kit",
      "Zustand",
      "shadcn/ui",
      "Tailwind CSS",
    ],
    links: { code: `${GITHUB}/Task-Manager` },
    media: {
      kind: "image",
      src: taskManager,
      srcSmall: taskManagerSmall,
      width: 1600,
      height: 639,
      alt: "Task Manager Kanban board with four columns of task cards",
      url: "localhost:5173",
    },
  },
  {
    title: "Markdown Editor",
    context: "Genitoom · Internship",
    year: "2026",
    summary:
      "A minimal, dark editor with a live preview: write Markdown on the left and see it rendered on the right as you type.",
    highlights: [
      "GitHub-flavoured Markdown and inline HTML through a remark / rehype pipeline.",
      "Synced scrolling between the editor and preview panes.",
      "Live word and character counts, copy in three formats, and .md import / export.",
    ],
    stack: [
      "React",
      "TypeScript",
      "react-markdown",
      "remark-gfm",
      "Tailwind CSS",
    ],
    links: { code: `${GITHUB}/Markdown-Previewer` },
    media: {
      kind: "image",
      src: markdownEditor,
      srcSmall: markdownEditorSmall,
      width: 1600,
      height: 1000,
      alt: "Markdown Editor with raw Markdown on the left and the rendered preview on the right",
      url: "localhost:5174",
    },
  },
  {
    title: "ESP32-CAM AI Camera",
    context: "Genitoom · Internship",
    year: "2026",
    summary:
      "A pocket camera that describes what it sees: press the button and an AI caption of the scene appears on its OLED screen, while the photo is archived to Telegram.",
    highlights: [
      "Camera driver, button, buzzer and SH1106 OLED firmware on the ESP32-CAM, with long captions word-wrapped and paged on the display.",
      "A Node.js / Express relay keeps every API key off the device and forwards images to a vision model through OpenRouter.",
      "Each capture and its caption is sent to a Telegram bot, building a timestamped archive with no database.",
    ],
    stack: [
      "C++",
      "ESP32-CAM",
      "Node.js",
      "Express",
      "OpenRouter",
      "Telegram Bot API",
    ],
    links: {},
    media: { kind: "camera" },
  },
];

export const archiveProjects: ArchiveProject[] = [
  {
    title: "Climezy",
    year: "2026",
    description:
      "Multi-city weather dashboard with local-time cards, a sortable table and favourites.",
    stack: ["React", "TypeScript", "TanStack Query"],
    links: { live: "https://climezy.vercel.app", code: `${GITHUB}/climezy` },
  },
  {
    title: "Binge",
    year: "2026",
    description:
      "Movie and TV browser: trending titles, search, details, cast and a watchlist.",
    stack: ["React", "TypeScript", "Tailwind CSS", "TMDB API"],
    links: { code: `${GITHUB}/Binge` },
  },
  {
    title: "Web to Figma Converter",
    year: "2026",
    description:
      "Turns a live web page into editable Figma layers through a Puppeteer backend.",
    stack: ["React", "Express", "Puppeteer"],
    links: {},
  },
  {
    title: "Hand Tracking",
    year: "2026",
    description:
      "Real-time hand landmark tracking from the webcam, in the browser.",
    stack: ["React", "TypeScript", "MediaPipe"],
    links: {},
  },
  {
    title: "Password Encryptor",
    year: "2026",
    description: "Encrypts and decrypts text with AES, entirely client-side.",
    stack: ["React", "TypeScript", "crypto-js"],
    links: {},
  },
  {
    title: "Modern Landing Page",
    year: "2026",
    description:
      "Responsive product landing page with pricing, testimonials and dark / light themes.",
    stack: ["React", "TypeScript", "Tailwind CSS", "shadcn/ui"],
    links: {},
  },
  {
    title: "Apple Product Page",
    year: "2026",
    description:
      "Apple-style product page with an interactive 3D model viewer and scroll animations.",
    stack: ["React Three Fiber", "GSAP", "Zustand"],
    links: { code: `${GITHUB}/GSAP_Webpage_Tutorial` },
  },
  {
    title: "This Portfolio",
    year: "2026",
    description:
      "Dual-mode portfolio with canvas and WebGL effects, tuned for every device.",
    stack: ["React 19", "TypeScript", "Vite", "Tailwind CSS"],
    links: { code: `${GITHUB}/portfolio-react` },
  },
];
