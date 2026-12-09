import { useEffect, useState } from "react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { useTheme } from "../context/ThemeContext";
import { creativeNavLinks, developerNavLinks } from "../view/navbar/links";
import { creativeLinks, developerLinks } from "../view/hero/Links";
import ToggleIcon from "./ToggleIcon";

const EASE = [0.76, 0, 0.24, 1] as const;

const overlayVariants: Variants = {
  closed: { clipPath: "inset(100% 0% 0% 0%)" },
  open: {
    clipPath: "inset(0% 0% 0% 0%)",
    transition: { duration: 0.6, ease: EASE, when: "beforeChildren" },
  },
  exit: {
    clipPath: "inset(0% 0% 100% 0%)",
    transition: { duration: 0.5, ease: EASE, delay: 0.1 },
  },
};

const linkVariants: Variants = {
  closed: { y: "110%" },
  open: (i: number) => ({
    y: "0%",
    transition: { duration: 0.6, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] },
  }),
  exit: { y: "-110%", transition: { duration: 0.3, ease: "easeIn" } },
};

/**
 * Navigation for phones & tablets (hidden on lg+, where NavBar takes over).
 * A floating bar holds the menu button and the mode toggle; the menu opens a
 * full-screen panel with the current mode's section links and socials.
 */
const MobileNav = () => {
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const isDev = theme === "developer";
  const links = isDev ? developerNavLinks : creativeNavLinks;
  const socials = isDev ? developerLinks : creativeLinks;

  // Lock page scroll & allow Escape while the menu is open
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  const goTo = (href: string) => {
    setOpen(false);
    // Wait for the panel to start closing (and scroll to unlock) before jumping
    setTimeout(() => {
      document
        .getElementById(href.slice(1))
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 350);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            key="mobile-menu"
            className="fixed inset-0 z-998 flex flex-col justify-between bg-primary-bg px-6 sm:px-10 pt-20 pb-32"
            variants={overlayVariants}
            initial="closed"
            animate="open"
            exit="exit"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
          >
            <div className="font-mono text-xs uppercase tracking-[0.3em] text-accent-color">
              // {isDev ? "Developer" : "Creative"} mode
            </div>

            <nav>
              <ul className="flex flex-col gap-2 sm:gap-4">
                {links.map(({ href, label }, i) => (
                  <li key={href} className="overflow-hidden">
                    <motion.a
                      href={href}
                      custom={i}
                      variants={linkVariants}
                      onClick={(e) => {
                        e.preventDefault();
                        goTo(href);
                      }}
                      className="group flex items-baseline gap-4 py-1"
                    >
                      <span className="font-mono text-xs sm:text-sm text-white/40">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="font-display uppercase leading-none text-[clamp(3rem,16vw,6.5rem)] transition-colors duration-300 group-hover:text-accent-color group-active:text-accent-color">
                        {label}
                      </span>
                    </motion.a>
                  </li>
                ))}
              </ul>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.45 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              className="flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-6">
                {socials.map(({ link, icon }) => (
                  <a
                    key={link}
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={icon.replace("bi-", "")}
                    className="text-2xl hover:text-accent-color transition-colors"
                  >
                    <i className={`bi ${icon}`} />
                  </a>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  // Close the menu so the mode-switch curtain plays cleanly
                  setOpen(false);
                  toggleTheme();
                }}
                className="font-mono text-[11px] uppercase tracking-widest text-white/60 hover:text-white"
              >
                Switch to {isDev ? "creative" : "developer"} →
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating bar */}
      <nav className="fixed bottom-5 left-0 z-999 flex w-full justify-center px-4 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-1 rounded-sm border bg-black/40 backdrop-blur-md p-1.5 shadow-2xl text-white">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-11 items-center gap-2 rounded-sm px-3 text-sm font-medium hover:bg-white/10 transition-colors"
          >
            {/* Hamburger morphs into a cross */}
            <span className="relative block h-3 w-5" aria-hidden="true">
              <span
                className={`absolute left-0 h-0.5 w-5 bg-current transition-all duration-300 ${
                  open ? "top-1.25 rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 h-0.5 w-5 bg-current transition-all duration-300 ${
                  open ? "top-1.25 -rotate-45" : "top-2.5"
                }`}
              />
            </span>
            <span className="w-11 text-left">{open ? "Close" : "Menu"}</span>
          </button>

          <span className="h-6 w-px bg-white/20" aria-hidden="true" />

          <div
            className="flex h-11 items-center px-2"
            // ToggleIcon switches the mode; close the menu as that starts
            onClickCapture={() => setOpen(false)}
            title={`Switch to ${isDev ? "creative" : "developer"} mode`}
          >
            <ToggleIcon size={44} />
          </div>
        </div>
      </nav>
    </>
  );
};

export default MobileNav;
