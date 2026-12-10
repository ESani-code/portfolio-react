import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { switchTimings } from "../components/modeswitch/timeline";

type Props = {
  children: ReactNode;
};

type Theme = "creative" | "developer";

type ThemeContextType = {
  theme: Theme;
  /** The mode being switched to while a transition is running. */
  nextTheme: Theme;
  isTransitioning: boolean;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const ThemeProvider = ({ children }: Props) => {
  const [theme, setTheme] = useState<Theme>("creative");
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [nextTheme, setNextTheme] = useState<Theme>("developer");

  const toggleTheme = () => {
    // Ignore repeat clicks while a switch is already in progress
    if (isTransitioning) return;
    setNextTheme(theme === "creative" ? "developer" : "creative");
    setIsTransitioning(true);
    // The coin toss (components/modeswitch) sets the pace: swap as soon as
    // the screen is covered, so the new mode settles behind the toss, then
    // let the panel lift
    const { swapMs, endMs } = switchTimings();

    setTimeout(() => {
      setTheme((prev) => (prev === "creative" ? "developer" : "creative"));
      // Jump back to the top so the new mode starts at its hero
      window.scrollTo({ top: 0, behavior: "instant" });

      // Keep the screen covered while the new mode mounts, then lift it
      setTimeout(() => {
        setIsTransitioning(false);
      }, endMs - swapMs);
    }, swapMs);
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme == "developer") {
      root.classList.add("developer");
      root.classList.remove("creative");
    } else {
      root.classList.remove("developer");
      root.classList.add("creative");
    }
  }, [theme]);

  return (
    <ThemeContext.Provider
      value={{ theme, nextTheme, isTransitioning, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context)
    throw new Error("useTheme must be used wwithin a Theme Provider");
  return context;
};

export default ThemeProvider;
