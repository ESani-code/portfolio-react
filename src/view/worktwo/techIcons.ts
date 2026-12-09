import type { SimpleIcon } from "simple-icons";
import {
  siArduino,
  siCplusplus,
  siEspressif,
  siExpress,
  siMaplibre,
  siMarkdown,
  siNodedotjs,
  siOpenrouter,
  siReact,
  siShadcnui,
  siTailwindcss,
  siTanstack,
  siTelegram,
  siTypescript,
  siVite,
  siZod,
} from "simple-icons";

/**
 * Every technology a project can list. Each one has a display name and,
 * where Simple Icons has it, a logo; the rest show as a text label.
 * Named imports keep only these icons in the bundle.
 */
export const TECH = {
  react: { name: "React", icon: siReact },
  typescript: { name: "TypeScript", icon: siTypescript },
  tailwind: { name: "Tailwind CSS", icon: siTailwindcss },
  vite: { name: "Vite", icon: siVite },
  tanstack: { name: "TanStack Query", icon: siTanstack },
  zod: { name: "Zod", icon: siZod },
  maplibre: { name: "MapLibre", icon: siMaplibre },
  shadcn: { name: "shadcn/ui", icon: siShadcnui },
  markdown: { name: "Markdown", icon: siMarkdown },
  dndkit: { name: "dnd-kit" },
  zustand: { name: "Zustand" },
  cpp: { name: "C++", icon: siCplusplus },
  espressif: { name: "ESP32", icon: siEspressif },
  arduino: { name: "Arduino", icon: siArduino },
  nodejs: { name: "Node.js", icon: siNodedotjs },
  express: { name: "Express", icon: siExpress },
  openrouter: { name: "OpenRouter", icon: siOpenrouter },
  telegram: { name: "Telegram Bot API", icon: siTelegram },
} satisfies Record<string, { name: string; icon?: SimpleIcon }>;

export type Tech = keyof typeof TECH;
