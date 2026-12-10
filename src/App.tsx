import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import ClickSpark from "./components/ClickSpark";
import { Skeleton } from "./components/ui/skeleton";
import Preloader from "./components/preloader/Preloader";
import ModeSwitch from "./components/modeswitch/ModeSwitch";
import PageTransitionProvider from "./context/TransitionContext";
import Home from "./pages/Home";

// The works archive is its own chunk: only downloaded when visited
const Works = lazy(() => import("./pages/Works"));

import "bootstrap-icons/font/bootstrap-icons.css";

const App = () => {
  return (
    <BrowserRouter>
      <PageTransitionProvider>
        <ClickSpark
          sparkColor="#ff2020"
          sparkSize={5}
          sparkRadius={30}
          sparkCount={9}
          duration={400}
        >
          <Preloader />
          <ModeSwitch />

          <Routes>
            <Route path="/" element={<Home />} />
            <Route
              path="/works"
              element={
                <Suspense fallback={<Skeleton className="h-screen w-full" />}>
                  <Works />
                </Suspense>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ClickSpark>
      </PageTransitionProvider>
    </BrowserRouter>
  );
};

export default App;
