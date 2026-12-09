import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import BlockCurtain, {
  CURTAIN_COVER_MS,
  type CurtainOrigin,
} from "../components/BlockCurtain";
import LogoMark from "../components/LogoMark";
import ScrambleText from "../components/ScrambleText";

type TransitionOptions = {
  /** Big word shown on the curtain, e.g. "WORKS". */
  label?: string;
  /** Viewport point the block wave starts from (usually the click position). */
  origin?: CurtainOrigin;
};

type PageTransitionContextType = {
  navigateWithTransition: (to: string, options?: TransitionOptions) => void;
};

type CurtainState = {
  show: boolean;
  label: string;
  origin?: CurtainOrigin;
  seed: number;
};

/** How long the curtain stays closed after the route changes. */
const HOLD_MS = 650;

const PALETTE = { base: "#101010", accents: ["#ff2340", "#1c1c1c"] };

const PageTransitionContext = createContext<
  PageTransitionContextType | undefined
>(undefined);

/**
 * Route transitions: the same block wave used for the mode switch closes
 * over the page, the route changes underneath, then the wave opens again.
 */
const PageTransitionProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();
  const busy = useRef(false);
  const [curtain, setCurtain] = useState<CurtainState>({
    show: false,
    label: "",
    seed: 10,
  });

  const navigateWithTransition = useCallback(
    (to: string, { label = "", origin }: TransitionOptions = {}) => {
      if (busy.current) return;
      busy.current = true;
      setCurtain((c) => ({ show: true, label, origin, seed: c.seed + 1 }));

      setTimeout(() => {
        navigate(to);
        // Hash targets (e.g. "/#motion-designs") handle their own scrolling
        if (!to.includes("#")) window.scrollTo({ top: 0, behavior: "instant" });

        setTimeout(() => {
          setCurtain((c) => ({ ...c, show: false }));
          busy.current = false;
        }, HOLD_MS);
      }, CURTAIN_COVER_MS);
    },
    [navigate],
  );

  return (
    <PageTransitionContext.Provider value={{ navigateWithTransition }}>
      {children}
      <BlockCurtain
        show={curtain.show}
        palette={PALETTE}
        origin={curtain.origin}
        seed={curtain.seed}
      >
        <LogoMark size={64} delay={0.3} drawDuration={0.6} />
        {curtain.label && (
          <ScrambleText
            text={curtain.label}
            delay={0.4}
            duration={0.6}
            className="font-display leading-none text-white text-[clamp(4.5rem,18vw,13rem)]"
          />
        )}
      </BlockCurtain>
    </PageTransitionContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const usePageTransition = () => {
  const context = useContext(PageTransitionContext);
  if (!context)
    throw new Error(
      "usePageTransition must be used within a PageTransitionProvider",
    );
  return context;
};

export default PageTransitionProvider;
