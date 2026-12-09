export type NavLink = { href: string; label: string };

/** Section links per mode, shared by the desktop NavBar and the MobileNav. */
export const creativeNavLinks: NavLink[] = [
  { href: "#about", label: "About" },
  { href: "#graphics", label: "Graphics" },
  { href: "#motion-designs", label: "Motion Designs" },
  { href: "#contact", label: "Contact" },
];

export const developerNavLinks: NavLink[] = [
  { href: "#about", label: "About" },
  { href: "#tech-stack", label: "Tech Stack" },
  { href: "#projects", label: "Projects" },
  { href: "#contact", label: "Contact" },
];
