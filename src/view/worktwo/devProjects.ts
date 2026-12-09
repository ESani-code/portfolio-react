import markdownEditor from "../../assets/projects/markdown-editor.webp";
import markdownEditorSmall from "../../assets/projects/markdown-editor-800.webp";
import taskManager from "../../assets/projects/task-manager.webp";
import taskManagerSmall from "../../assets/projects/task-manager-800.webp";
import weather from "../../assets/projects/weather-tracking.webp";
import weatherSmall from "../../assets/projects/weather-tracking-800.webp";
import type { Tech } from "./techIcons";

/**
 * Developer projects: the single source for the Developer Projects section,
 * told as case studies. Strongest first.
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
  /** Keys into the tech registry, which supplies each logo. */
  stack: Tech[];
  links: ProjectLinks;
  media: ImageMedia | VisualMedia;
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
    stack: ["react", "typescript", "tanstack", "zod", "maplibre", "tailwind"],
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
    stack: ["react", "typescript", "dndkit", "zustand", "shadcn", "tailwind"],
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
    stack: ["react", "typescript", "markdown", "tailwind", "vite"],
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
      "cpp",
      "espressif",
      "arduino",
      "nodejs",
      "express",
      "openrouter",
      "telegram",
    ],
    links: {},
    media: { kind: "camera" },
  },
];
