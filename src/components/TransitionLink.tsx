import type { MouseEvent, ReactNode } from "react";
import { Link } from "react-router-dom";
import { usePageTransition } from "../context/TransitionContext";

type TransitionLinkProps = {
  to: string;
  /** Word shown on the transition curtain. */
  label?: string;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
};

/**
 * Drop-in replacement for <Link> that plays the block-curtain transition
 * (starting from where the user clicked) before changing route.
 * Modifier-clicks still open in a new tab as normal.
 */
const TransitionLink = ({
  to,
  label,
  className,
  children,
  ...rest
}: TransitionLinkProps) => {
  const { navigateWithTransition } = usePageTransition();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    e.preventDefault();

    // Keyboard activation has no pointer position: start from the link itself
    let origin = { x: e.clientX, y: e.clientY };
    if (e.detail === 0) {
      const r = e.currentTarget.getBoundingClientRect();
      origin = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    navigateWithTransition(to, { label, origin });
  };

  return (
    <Link to={to} onClick={handleClick} className={className} {...rest}>
      {children}
    </Link>
  );
};

export default TransitionLink;
