import { lazy, Suspense, useEffect } from "react";
import AnimateMode from "../AnimateMode.tsx";
import Creative from "../../view/hero/Creative.tsx";

// The developer hero (ASCII canvas, portrait, orbs) is split into its own chunk:
// Creative-mode visitors never download it unless they switch modes.
const loadDeveloper = () => import("../../view/hero/Developer.tsx");
const Developer = lazy(loadDeveloper);

const Hero = () => {
  // Prefetch quietly once the page has settled so the mode switch stays
  // instant. Waits for an idle moment so parsing the chunk never lands
  // mid-interaction.
  useEffect(() => {
    let idle = 0;
    const id = setTimeout(() => {
      if (typeof window.requestIdleCallback === "function")
        idle = window.requestIdleCallback(() => void loadDeveloper(), {
          timeout: 4000,
        });
      else void loadDeveloper();
    }, 5000);
    return () => {
      clearTimeout(id);
      if (idle) window.cancelIdleCallback(idle);
    };
  }, []);

  return (
    <section
      id="hero"
      className="min-h-screen w-full flex flex-col justify-center items-center text-center"
    >
      <AnimateMode
        creative={<Creative />}
        developer={
          <Suspense fallback={<div className="min-h-screen" />}>
            <Developer />
          </Suspense>
        }
      />
    </section>
  );
};

export default Hero;
