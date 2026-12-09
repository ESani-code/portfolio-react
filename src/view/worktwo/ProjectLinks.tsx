import { cn } from "../../lib/utils";
import type { ProjectLinks as Links } from "./devProjects";

type ProjectLinksProps = {
  links: Links;
  /** Project name, so screen readers hear "Weather Tracking live demo". */
  title: string;
  /** "button" for case studies, "inline" for the archive rows. */
  variant?: "button" | "inline";
};

const STYLES = {
  button: {
    live: "rounded-full bg-accent-color px-5 py-2 text-black hover:bg-white",
    code: "rounded-full border border-white/25 px-5 py-2 hover:border-white hover:bg-white/10",
  },
  inline: {
    live: "text-accent-color hover:text-white",
    code: "text-white/60 hover:text-white",
  },
};

/** Live demo / source links; renders nothing when a project has neither. */
const ProjectLinks = ({
  links,
  title,
  variant = "button",
}: ProjectLinksProps) => {
  if (!links.live && !links.code) return null;
  const style = STYLES[variant];
  const base =
    "inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.15em] transition-colors duration-300";

  return (
    <div
      className={cn(
        "flex items-center",
        variant === "button" ? "gap-3" : "gap-4",
      )}
    >
      {links.live && (
        <a
          href={links.live}
          target="_blank"
          rel="noreferrer"
          className={cn(base, style.live)}
        >
          Live <span aria-hidden="true">↗</span>
          <span className="sr-only">
            {title} live demo (opens in a new tab)
          </span>
        </a>
      )}
      {links.code && (
        <a
          href={links.code}
          target="_blank"
          rel="noreferrer"
          className={cn(base, style.code)}
        >
          Code <span aria-hidden="true">↗</span>
          <span className="sr-only">
            {title} source code on GitHub (opens in a new tab)
          </span>
        </a>
      )}
    </div>
  );
};

export default ProjectLinks;
