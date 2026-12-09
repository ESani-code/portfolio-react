import type { Orb } from "../../components/GlassOrbs";

/** Content & decoration for the Developer hero (edit here, not in the JSX). */

export const developerName = "Emmanuel Sani";

export const developerRoles = [
  "Front-end Developer",
  "Software Engineer",
  "Problem Solver",
] as const;

/** Code fragments that type themselves out in the ASCII background. */
export const codeSnippets = [
  "const dev = () => ship();",
  "npm run build",
  "git push origin main",
  "<Hero mode='dev' />",
  "useEffect(() => {}, []);",
  "O(n log n)",
  "200 OK",
  "fn solve(problem) -> Idea",
  "while (alive) learn();",
  "export default Portfolio;",
] as const;

/**
 * Glass orbs, placed around (not over) the portrait and name. Blur reads as
 * depth: the most blurred orbs feel furthest away. Two are dropped on phones
 * to keep the small screen calm.
 */
export const heroOrbs: Orb[] = [
  {
    size: "clamp(130px, 16vw, 250px)",
    x: "13%",
    y: "30%",
    blur: 7,
    drift: [10, -22],
    duration: 11,
  },
  {
    size: "clamp(54px, 6vw, 96px)",
    x: "84%",
    y: "24%",
    blur: 1.5,
    drift: [-8, 14],
    duration: 8,
    delay: -3,
  },
  {
    size: "clamp(100px, 12vw, 190px)",
    x: "88%",
    y: "70%",
    blur: 10,
    color: "#b3122a",
    drift: [-12, -16],
    duration: 13,
    delay: -5,
    className: "hidden md:block",
  },
  {
    size: "clamp(40px, 4.5vw, 72px)",
    x: "10%",
    y: "78%",
    blur: 2.5,
    drift: [8, -12],
    duration: 9,
    delay: -2,
  },
  {
    size: "clamp(24px, 2.4vw, 38px)",
    x: "66%",
    y: "14%",
    blur: 0.5,
    color: "#ff8a98",
    drift: [6, 10],
    duration: 7,
    delay: -4,
    className: "hidden md:block",
  },
];
