import FeaturedProject from "./FeaturedProject";
import ProjectArchive from "./ProjectArchive";
import { featuredProjects } from "./devProjects";

/**
 * Developer projects: featured case studies, then a compact archive.
 * Content lives in devProjects.ts.
 */
const Developer = () => {
  return (
    <section
      aria-labelledby="dev-projects-title"
      className="w-full px-4 py-16 text-left md:px-3 lg:py-24"
    >
      <div className="mb-12 flex flex-col gap-3 md:mb-16 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-4 font-mono text-sm font-bold tracking-widest text-accent-color">
            // Projects
          </p>
          <h2
            id="dev-projects-title"
            className="font-display text-[clamp(2.75rem,8vw,6rem)] uppercase leading-[0.9] tracking-wider"
          >
            Things I've <span className="text-accent-color">built.</span>
          </h2>
        </div>
        <p className="max-w-xs font-mono text-xs uppercase leading-relaxed tracking-[0.2em] text-white/50">
          A few case studies, then everything else I've shipped or tinkered
          with.
        </p>
      </div>

      <div className="flex flex-col gap-20 md:gap-28">
        {featuredProjects.map((project, i) => (
          <FeaturedProject key={project.title} project={project} index={i} />
        ))}
      </div>

      <div className="mt-24 md:mt-32">
        <ProjectArchive />
      </div>
    </section>
  );
};

export default Developer;
