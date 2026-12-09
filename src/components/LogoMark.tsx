import { motion } from "motion/react";

/** The three paths that make up the brand mark (same artwork as ToggleIcon). */
const LOGO_PATHS = [
  "M204.74,81.91c-9.54-16.49-23.29-30.24-39.79-39.78-15.97-9.25-34.53-14.54-54.32-14.54H2v54.32c0,15,6.08,28.58,15.91,38.41.48.47.96.93,1.45,1.39l.03.02,14.39,14.5,22.54,22.71,31.37,31.6,22.94,23.11,7.09,7.13c2.02,2.71,4.42,5.12,7.08,7.14l.02.02c10.84,8.24,26.18,10.36,39.65,2.66.16-.09.32-.18.48-.28,16.5-9.54,30.25-23.29,39.79-39.78,9.24-15.97,14.53-34.53,14.53-54.31s-5.29-38.35-14.53-54.32ZM164.95,136.23c0,7.16-1.38,14.01-3.91,20.27-.28.7-.57,1.39-.89,2.08-8.52,18.84-27.48,31.96-49.52,31.96v-54.31h-54.31v-54.32h54.02c.1,0,.2,0,.29,0,28.24.29,51.7,21.9,54.12,49.58.02.18.03.37.04.55.04.45.07.89.09,1.34,0,.11,0,.23,0,.35.02.34.04.68.04,1.02.01.15.01.3.01.45,0,.27,0,.54,0,.81v.21Z",
  "M294.01,66.74v129.48c-35.76,0-64.74-28.98-64.74-64.73V2c35.75,0,64.74,28.99,64.74,64.74Z",
  "M423.49,260.97h-64.74c-35.75,0-64.74-28.99-64.74-64.75h64.74c35.75,0,64.74,28.99,64.74,64.75Z",
];

type LogoMarkProps = {
  size?: number;
  /** Stroke / fill colour. Defaults to the accent colour token. */
  color?: string;
  /** Seconds to wait before the stroke starts drawing. */
  delay?: number;
  /** Seconds the stroke takes to draw. */
  drawDuration?: number;
  /** Fill the shapes once the stroke has drawn. */
  fill?: boolean;
  className?: string;
};

/**
 * Brand mark that draws itself in (stroke) and then floods with colour.
 * Used by the Preloader and the mode/page transition curtains.
 */
const LogoMark = ({
  size = 120,
  color = "var(--accent-color)",
  delay = 0,
  drawDuration = 1.1,
  fill = true,
  className = "",
}: LogoMarkProps) => {
  return (
    <svg
      viewBox="-6 -6 440 280"
      width={size}
      height={(size * 280) / 440}
      className={className}
      aria-hidden="true"
    >
      {LOGO_PATHS.map((d, i) => (
        <motion.path
          key={i}
          d={d}
          stroke={color}
          strokeWidth={6}
          strokeLinejoin="round"
          initial={{ pathLength: 0, fillOpacity: 0 }}
          animate={{ pathLength: 1, fillOpacity: fill ? 1 : 0 }}
          style={{ fill: color }}
          transition={{
            pathLength: {
              delay: delay + i * 0.15,
              duration: drawDuration,
              ease: [0.65, 0, 0.35, 1],
            },
            fillOpacity: {
              delay: delay + drawDuration * 0.75 + i * 0.15,
              duration: 0.45,
              ease: "easeOut",
            },
          }}
        />
      ))}
    </svg>
  );
};

export default LogoMark;
