import FeaturedProject from "./FeaturedProject";
import { featuredProjects } from "./devProjects";

/**
 * Developer projects: one case-study card per highlighted project.
 * Content lives in devProjects.ts.
 */
const Developer = () => {
  return (
    <section
      aria-labelledby="dev-projects-title"
      className="w-full px-5 py-16 text-left md:px-8 lg:py-24"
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
          A closer look at the problems, the decisions and the stack behind each
          build.
        </p>
      </div>

      <div className="flex flex-col gap-10 md:gap-16">
        {featuredProjects.map((project, i) => (
          <FeaturedProject key={project.title} project={project} index={i} />
        ))}
      </div>
    </section>
  );
};

export default Developer;
