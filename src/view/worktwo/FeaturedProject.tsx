import { motion } from "motion/react";
import BrowserFrame from "../../components/BrowserFrame";
import { cn } from "../../lib/utils";
import CameraVisual from "./CameraVisual";
import ProjectLinks from "./ProjectLinks";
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
 * One case study: media on one side, the write-up on the other, swapping
 * sides on every row from lg up. Phones and tablets stack media first.
 */
const FeaturedProject = ({ project, index }: FeaturedProjectProps) => {
  const flipped = index % 2 === 1;
  const number = String(index + 1).padStart(2, "0");

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.9, ease: EASE }}
      aria-labelledby={`project-${index}`}
      className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12"
    >
      <div className={cn("lg:col-span-7", flipped && "lg:order-2")}>
        <ProjectMedia project={project} />
      </div>

      <div className={cn("lg:col-span-5", flipped && "lg:order-1")}>
        <p className="mb-3 flex flex-wrap items-center gap-x-3 font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">
          <span className="text-accent-color">{number}</span>
          <span>{project.context}</span>
          <span aria-hidden="true">·</span>
          <span>{project.year}</span>
        </p>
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

        <ul aria-label="Built with" className="mt-6 flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <li
              key={tech}
              className="rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-white/65"
            >
              {tech}
            </li>
          ))}
        </ul>

        <div className="mt-7">
          <ProjectLinks links={project.links} title={project.title} />
        </div>
      </div>
    </motion.article>
  );
};

export default FeaturedProject;
