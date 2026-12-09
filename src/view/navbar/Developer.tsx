import { developerNavLinks } from "./links";

// Desktop navbar splits the links either side of the mode toggle
const left = developerNavLinks.slice(0, 2);
const right = developerNavLinks.slice(2);

export const DeveloperLeft = () => {
  return (
    <div className="flex items-center gap-3">
      {left.map((link) => (
        <a key={link.href} href={link.href} className="links">
          {link.label}
        </a>
      ))}
    </div>
  );
};

export const DeveloperRight = () => {
  return (
    <div className="flex items-center gap-3">
      {right.map((link) => (
        <a key={link.href} href={link.href} className="links">
          {link.label}
        </a>
      ))}
    </div>
  );
};
