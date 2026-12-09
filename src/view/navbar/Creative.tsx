import { creativeNavLinks } from "./links";

// Desktop navbar splits the links either side of the mode toggle
const left = creativeNavLinks.slice(0, 2);
const right = creativeNavLinks.slice(2);

export const CreativeLeft = () => {
  return (
    <div className="flex items-center gap-3">
      {left.map(({ href, label }) => (
        <a key={href} href={href} className="links">
          {label}
        </a>
      ))}
    </div>
  );
};

export const CreativeRight = () => {
  return (
    <div className="flex items-center gap-3">
      {right.map(({ href, label }) => (
        <a key={href} href={href} className="links">
          {label}
        </a>
      ))}
    </div>
  );
};
