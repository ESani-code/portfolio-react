import { ArrowUpRight } from "lucide-react";
import { siGithub } from "simple-icons";
import SimpleIcon from "../../components/SimpleIcon";
import type { ProjectLinks as Links } from "./devProjects";

type ProjectLinksProps = {
  links: Links;
  /** Project name, so screen readers hear "Weather Tracking on GitHub". */
  title: string;
};

const ICON_LINK =
  "grid size-11 place-items-center rounded-full border border-white/15 text-white/70 outline-none transition-colors duration-300 hover:border-accent-color hover:bg-accent-color hover:text-black focus-visible:border-accent-color focus-visible:text-accent-color";

/**
 * Icon links for a project: the GitHub logo for the source, an arrow for
 * the live demo. Renders nothing when a project has neither.
 */
const ProjectLinks = ({ links, title }: ProjectLinksProps) => {
  if (!links.live && !links.code) return null;

  return (
    <div className="flex shrink-0 items-center gap-2">
      {links.code && (
        <a
          href={links.code}
          target="_blank"
          rel="noreferrer"
          title="Source code on GitHub"
          className={ICON_LINK}
        >
          <SimpleIcon icon={siGithub} className="size-5" />
          <span className="sr-only">
            {title} on GitHub (opens in a new tab)
          </span>
        </a>
      )}
      {links.live && (
        <a
          href={links.live}
          target="_blank"
          rel="noreferrer"
          title="Live demo"
          className={ICON_LINK}
        >
          <ArrowUpRight aria-hidden="true" className="size-5" />
          <span className="sr-only">
            {title} live demo (opens in a new tab)
          </span>
        </a>
      )}
    </div>
  );
};

export default ProjectLinks;
