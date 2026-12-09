"use client";
import { useRef, useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

interface MagneticProps {
  magneticDistance?: number;
  strength?: number;
  stiffness?: number;
  damping?: number;
  children: React.ReactNode | ((isHovering: boolean) => React.ReactNode);
}

/*
 * One shared pointer listener for every Magnetic element. Pointer moves are
 * batched into a single animation frame, and element positions are cached
 * until the page scrolls or resizes. Previously each element had its own
 * listener that read layout (getBoundingClientRect) and set React state on
 * every mousemove, which forced extra layouts & re-renders per event.
 */
type Subscriber = (x: number, y: number) => void;
const subscribers = new Set<Subscriber>();
let layoutVersion = 0;
let frame = 0;
let px = 0;
let py = 0;

const onPointerMove = (e: PointerEvent) => {
  if (e.pointerType !== "mouse") return;
  px = e.clientX;
  py = e.clientY;
  if (!frame)
    frame = requestAnimationFrame(() => {
      frame = 0;
      subscribers.forEach((fn) => fn(px, py));
    });
};
const invalidateLayout = () => {
  layoutVersion++;
};

const subscribe = (fn: Subscriber) => {
  if (subscribers.size === 0) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", invalidateLayout, { passive: true });
    window.addEventListener("resize", invalidateLayout, { passive: true });
  }
  subscribers.add(fn);
  return () => {
    subscribers.delete(fn);
    if (subscribers.size === 0) {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", invalidateLayout);
      window.removeEventListener("resize", invalidateLayout);
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };
};

export function Magnetic({
  magneticDistance = 200,
  strength = 0.9,
  stiffness = 80,
  damping = 10,
  children,
}: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness, damping });
  const springY = useSpring(y, { stiffness, damping });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    // Touch screens have no hover: skip the listener entirely
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;

    let centre = { x: 0, y: 0 };
    let measuredAt = -1;
    let hovering = false;

    return subscribe((cx, cy) => {
      const el = ref.current;
      if (!el) return;
      if (measuredAt !== layoutVersion) {
        const rect = el.getBoundingClientRect();
        // Remove the element's own magnetic offset to get its resting centre
        centre = {
          x: rect.left + rect.width / 2 - springX.get(),
          y: rect.top + rect.height / 2 - springY.get(),
        };
        measuredAt = layoutVersion;
      }
      const dx = cx - centre.x;
      const dy = cy - centre.y;
      const dist = Math.hypot(dx, dy);
      const inside = dist < magneticDistance;

      if (inside) {
        const pull = Math.pow(1 - dist / magneticDistance, 0.5);
        x.set(dx * pull * strength);
        y.set(dy * pull * strength);
      } else if (hovering) {
        x.set(0);
        y.set(0);
      }
      // Only re-render when the hover state actually flips
      if (inside !== hovering) {
        hovering = inside;
        setIsHovering(inside);
      }
    });
  }, [x, y, springX, springY, magneticDistance, strength]);

  return (
    <motion.div
      ref={ref}
      style={{
        x: springX,
        y: springY,
        display: "inline-block",
        // Own compositor layer: the spring moves it every frame, which would
        // otherwise repaint the large hero layer underneath each time
        willChange: "transform",
      }}
    >
      {typeof children === "function" ? children(isHovering) : children}
    </motion.div>
  );
}
