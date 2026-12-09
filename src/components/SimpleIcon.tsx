import type { SimpleIcon as SimpleIconData } from "simple-icons";

type SimpleIconProps = {
  icon: SimpleIconData;
  className?: string;
};

/**
 * Renders a Simple Icons brand logo (24 x 24 path) in `currentColor`,
 * so it takes the colour of its text. Decorative: label the parent.
 */
const SimpleIcon = ({ icon, className }: SimpleIconProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
    className={className}
  >
    <path d={icon.path} />
  </svg>
);

export default SimpleIcon;
