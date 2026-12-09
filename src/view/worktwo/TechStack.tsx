import SimpleIcon from "../../components/SimpleIcon";
import { TECH, type Tech } from "./techIcons";

type TechStackProps = {
  stack: Tech[];
};

/**
 * A project's stack as a row of accent-coloured logos. Each logo names
 * itself in a tooltip on hover or keyboard focus and to screen readers;
 * tech without a logo shows its name instead.
 */
const TechStack = ({ stack }: TechStackProps) => (
  <ul aria-label="Built with" className="flex flex-wrap items-center gap-2">
    {stack.map((key) => {
      const tech = TECH[key];
      if (!("icon" in tech)) {
        return (
          <li
            key={key}
            className="flex h-10 items-center rounded-lg border border-white/10 px-3 font-mono text-[10px] uppercase tracking-[0.15em] text-accent-color"
          >
            {tech.name}
          </li>
        );
      }
      return (
        <li
          key={key}
          tabIndex={0}
          className="group/tech relative grid size-10 place-items-center rounded-lg border border-white/10 text-accent-color outline-none transition-colors duration-300 hover:border-accent-color/60 hover:bg-accent-color/10 focus-visible:border-accent-color"
        >
          <SimpleIcon icon={tech.icon} className="size-5" />
          <span className="sr-only">{tech.name}</span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md bg-white px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-black opacity-0 transition duration-200 group-hover/tech:translate-y-0 group-hover/tech:opacity-100 group-focus-visible/tech:translate-y-0 group-focus-visible/tech:opacity-100"
          >
            {tech.name}
          </span>
        </li>
      );
    })}
  </ul>
);

export default TechStack;
