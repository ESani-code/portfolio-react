import { motion } from "motion/react";
import BrowserFrame from "../../components/BrowserFrame";
import { cn } from "../../lib/utils";
import CameraVisual from "./CameraVisual";
import ProjectLinks from "./ProjectLinks";
import TechStack from "./TechStack";
import type { FeaturedProject as Project } from "./devProjects";

const EASE = [0.16, 1, 0.3, 1] as const;

type FeaturedProjectProps = {
  project: Project;
  index: number;
};

/** Screenshot (or drawn visual) for a case study. */
const ProjectMedia = ({ project }: { project: Project }) => {
  const { media } = project;
  if (media.kind === "camera") {
    return (
      <BrowserFrame url="esp32-cam · serial">
        <CameraVisual />
      </BrowserFrame>
    );
  }
  return (
    <BrowserFrame url={media.url}>
      <img
        src={media.src}
        srcSet={`${media.srcSmall} 800w, ${media.src} 1600w`}
        sizes="(min-width: 1024px) 56vw, 100vw"
        alt={media.alt}
        width={media.width}
        height={media.height}
        loading="lazy"
        decoding="async"
        className="block h-auto w-full"
      />
    </BrowserFrame>
  );
};

/**
 * One case study as a bordered card: media on one side, the write-up on
 * the other, swapping sides on every card from lg up. Phones and tablets
 * stack media first. Links sit top right; the stack shows as logos.
 */
const FeaturedProject = ({ project, index }: FeaturedProjectProps) => {
  const flipped = index % 2 === 1;
  const number = String(index + 1).padStart(2, "0");

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: EASE }}
      aria-labelledby={`project-${index}`}
      className="grid items-center gap-8 rounded-2xl border border-white/10 bg-white/[0.015] p-4 transition-colors duration-500 hover:border-accent-color/40 md:p-8 lg:grid-cols-12 lg:gap-12"
    >
      <div className={cn("lg:col-span-7", flipped && "lg:order-2")}>
        <ProjectMedia project={project} />
      </div>

      <div
        className={cn(
          "px-1 pb-2 md:px-0 md:pb-0 lg:col-span-5",
          flipped && "lg:order-1",
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <p className="mb-3 flex flex-wrap items-center gap-x-3 font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">
            <span className="text-accent-color">{number}</span>
            <span>{project.context}</span>
            <span aria-hidden="true">·</span>
            <span>{project.year}</span>
          </p>
          <ProjectLinks links={project.links} title={project.title} />
        </div>
        <h3
          id={`project-${index}`}
          className="font-display text-[clamp(2.25rem,5vw,3.75rem)] uppercase leading-[0.9] tracking-wider"
        >
          {project.title}
        </h3>
        <p className="mt-4 text-sm leading-relaxed text-white/70 md:text-base">
          {project.summary}
        </p>

        <ul className="mt-5 flex flex-col gap-2.5">
          {project.highlights.map((highlight) => (
            <li
              key={highlight}
              className="flex gap-3 text-sm leading-relaxed text-white/85"
            >
              <span
                aria-hidden="true"
                className="mt-[0.55em] size-1.5 shrink-0 bg-accent-color"
              />
              {highlight}
            </li>
          ))}
        </ul>

        <div className="mt-7">
          <TechStack stack={project.stack} />
        </div>
      </div>
    </motion.article>
  );
};

export default FeaturedProject;
