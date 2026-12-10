import { lazy, Suspense, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { Skeleton } from "../components/ui/skeleton";

import ErrorBoundary from "../components/ErrorBoundary";
import NavBar from "../components/NavBar";
import MobileNav from "../components/MobileNav";

const Hero = lazy(() => import("../components/sections/Hero"));
// const NavBar = lazy(() => import("../components/NavBar"));
// const MobileNav = lazy(() => import("../components/MobileNav"));
const About = lazy(() => import("../components/sections/About"));
const WorkOne = lazy(() => import("../components/sections/WorkOne"));
const WorkTwo = lazy(() => import("../components/sections/WorkTwo"));
const Contact = lazy(() => import("../components/sections/Contact"));

/**
 * Scrolls to the section named in the URL hash (e.g. "/#motion-designs").
 * Sections are lazy-loaded, so wait briefly for the target to mount.
 */
const useScrollToHash = () => {
  const { hash } = useLocation();
  const arrived = useRef(false);

  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    let frame = 0;
    const giveUpAt = performance.now() + 2500;

    const tryScroll = () => {
      const el = document.getElementById(id);
      if (el) {
        // el.scrollIntoView({ behavior: "instant", block: "start" });
        // return;

        const reduce = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        el.scrollIntoView({
          behavior: !arrived.current ? "instant" : reduce ? "auto" : "smooth",
          block: "start",
        });
        arrived.current = true;
        return;
      }
      if (performance.now() < giveUpAt)
        frame = requestAnimationFrame(tryScroll);
    };
    frame = requestAnimationFrame(tryScroll);
    return () => cancelAnimationFrame(frame);
  }, [hash]);
};

const Home = () => {
  useScrollToHash();

  // Each section has its own ErrorBoundary: if one fails, the rest still render
  return (
    <section className="flex flex-col -mt-3 gap-y-3">
      <div className="hidden lg:block">
        <ErrorBoundary name="NavBar">
          <Suspense fallback={<Skeleton className="h-full w-full" />}>
            <NavBar />
          </Suspense>
        </ErrorBoundary>
      </div>
      {/* Phones & tablets */}
      <div className="lg:hidden">
        <ErrorBoundary name="MobileNav">
          <Suspense fallback={null}>
            <MobileNav />
          </Suspense>
        </ErrorBoundary>
      </div>

      <ErrorBoundary name="Hero">
        <Suspense fallback={<Skeleton className="h-full w-full" />}>
          <Hero />
        </Suspense>
      </ErrorBoundary>
      <ErrorBoundary name="About">
        <Suspense fallback={<Skeleton className="h-full w-full" />}>
          <About />
        </Suspense>
      </ErrorBoundary>
      <ErrorBoundary name="WorkOne">
        <Suspense fallback={<Skeleton className="h-full w-full" />}>
          <WorkOne />
        </Suspense>
      </ErrorBoundary>
      <ErrorBoundary name="WorkTwo">
        <Suspense fallback={<Skeleton className="h-full w-full" />}>
          <WorkTwo />
        </Suspense>
      </ErrorBoundary>
      <ErrorBoundary name="Contact">
        <Suspense fallback={<Skeleton className="h-full w-full" />}>
          <Contact />
        </Suspense>
      </ErrorBoundary>
    </section>
  );
};

export default Home;
