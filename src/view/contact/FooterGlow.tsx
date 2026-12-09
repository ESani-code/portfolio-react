import { motion } from "motion/react";

/*
 * Soft horizon glow rising from the bottom of the footer, tinted with the
 * accent colour. It is a static gradient: painted once, then only its opacity
 * animates on reveal, which the compositor handles (no blur filter, no
 * per-frame repaint), so it costs nothing while scrolling.
 */
const GLOW = [
  // Tight, brighter core hugging the bottom edge
  "radial-gradient(45% 38% at 50% 100%, color-mix(in oklab, var(--accent-color) 26%, transparent), transparent 70%)",
  // Wide, faint bloom that fades out well before the headline
  "radial-gradient(85% 75% at 50% 100%, color-mix(in oklab, var(--accent-color) 12%, transparent), transparent 72%)",
].join(", ");

const FooterGlow = () => (
  <motion.div
    aria-hidden="true"
    initial={{ opacity: 0 }}
    whileInView={{ opacity: 1 }}
    viewport={{ once: true, amount: 0.3 }}
    transition={{ duration: 1.8, ease: "easeOut" }}
    className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-3/4"
    style={{ background: GLOW }}
  />
);

export default FooterGlow;
