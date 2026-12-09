import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext";

type AnimatedModeProps = {
  creative: React.ReactNode;
  developer: React.ReactNode;
  className?: string;
};

export const AnimatedMode = ({
  creative,
  developer,
  className = "",
}: AnimatedModeProps) => {
  const { theme } = useTheme();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={theme}
        initial={{ opacity: 0, y: 30 }}
        animate={{
          opacity: 1,
          y: 0,
          // Short enough to finish behind the mode-switch curtain
          transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
        }}
        exit={{ opacity: 0, transition: { duration: 0.2 } }}
        className={`${className} w-full`}
      >
        {theme === "developer" ? developer : creative}
      </motion.div>
    </AnimatePresence>
  );
};

export default AnimatedMode;
