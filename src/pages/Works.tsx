import { lazy, Suspense, useEffect } from "react";
import Header from "../view/works/Header";
import Gallery from "../view/works/Gallery";
import ErrorBoundary from "../components/ErrorBoundary";

// Shared with Home (also lazy there) so it stays in one chunk
const Contact = lazy(() => import("../components/sections/Contact"));

/** "/works": the full creative archive — graphics, motion design & video editing. */
const Works = () => {
  useEffect(() => {
    const previous = document.title;
    document.title = "Works — Emmanuel Sani";
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <main id="works" className="min-h-screen">
      <Header />
      <ErrorBoundary name="Gallery">
        <Gallery />
      </ErrorBoundary>
      <ErrorBoundary name="Contact">
        <Suspense fallback={null}>
          <Contact />
        </Suspense>
      </ErrorBoundary>
    </main>
  );
};

export default Works;
