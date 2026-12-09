import ProjectLinks from "./ProjectLinks";
import { archiveProjects } from "./devProjects";

/** Columns shared by the header row and each project row (md and up). */
const COLUMNS =
  "md:grid md:grid-cols-[4rem_minmax(0,1.1fr)_minmax(0,1.4fr)_minmax(0,1fr)_7rem] md:items-baseline md:gap-6";

/**
 * Compact index of the other projects, styled like a directory listing.
 * A real list, laid out as table columns from md up and as stacked
 * entries on phones.
 */
const ProjectArchive = () => (
  <div>
    <div className="mb-6 flex items-end justify-between gap-4 border-b border-white/10 pb-4">
      <h3 className="font-mono text-sm text-white/80">
        <span className="text-accent-color">$</span> ls -la ~/projects/archive
      </h3>
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">
        {archiveProjects.length} more
      </p>
    </div>

    <div
      aria-hidden="true"
      className={`hidden pb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/35 ${COLUMNS}`}
    >
      <span>Year</span>
      <span>Project</span>
      <span>About</span>
      <span>Built with</span>
      <span className="text-right">Links</span>
    </div>

    <ul>
      {archiveProjects.map((project) => (
        <li
          key={project.title}
          className={`group border-t border-white/10 py-5 transition-colors duration-300 hover:bg-white/[0.02] md:py-4 ${COLUMNS}`}
        >
          <p className="font-mono text-xs text-white/40">{project.year}</p>
          <h4 className="mt-1 text-lg font-semibold transition-colors duration-300 group-hover:text-accent-color md:mt-0 md:text-base">
            {project.title}
          </h4>
          <p className="mt-1 text-sm leading-relaxed text-white/60 md:mt-0">
            {project.description}
          </p>
          <p className="mt-2 font-mono text-[11px] leading-relaxed text-white/45 md:mt-0">
            {project.stack.join(" · ")}
          </p>
          <div className="mt-3 md:mt-0 md:flex md:justify-end">
            <ProjectLinks
              links={project.links}
              title={project.title}
              variant="inline"
            />
          </div>
        </li>
      ))}
    </ul>
  </div>
);

export default ProjectArchive;
