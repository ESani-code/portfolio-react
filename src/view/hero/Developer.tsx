import { useRef } from "react";
import { useInView } from "framer-motion";
import AsciiField from "../../components/AsciiField";
import GlassOrbs from "../../components/GlassOrbs";
import BreathingText from "../../components/ui/BreathingText";
import ContactBar from "./ContactBar";
import Portrait from "./Portrait";
import {
  codeSnippets,
  developerName,
  developerRoles,
  heroOrbs,
} from "./developerContent";
import "../../styles/DeveloperHero.css";

/**
 * Developer hero. Layers, back to front:
 * 1. AsciiField: animated code/character grid filling the section
 * 2. Vignette: darkens the edges so the centre reads first
 * 3. GlassOrbs: blurred glass spheres for depth
 * 4. Content: floating monochrome head, breathing name, roles
 * The ContactBar (logo & socials) sits on top, as in the Creative hero.
 */
const Developer = () => {
  const ref = useRef<HTMLElement>(null);
  // Pause every CSS animation in the hero while it is off screen
  const onScreen = useInView(ref);

  return (
    <section
      ref={ref}
      data-paused={!onScreen}
      className="relative isolate flex min-h-svh w-full flex-col items-center justify-center overflow-hidden px-6 pt-28 pb-32 lg:pt-24 lg:pb-36"
    >
      <ContactBar />

      <AsciiField
        snippets={codeSnippets}
        className="absolute inset-0 -z-10 text-white animate-in fade-in duration-1000"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_75%_70%_at_50%_45%,transparent_35%,var(--primary-bg)_100%)]"
      />
      <GlassOrbs orbs={heroOrbs} className="-z-10" />

      <div className="flex flex-col items-center text-center">
        {/* Scales with width on phones and with height on laptops */}
        <Portrait className="w-[min(78vw,24rem)] md:w-[min(58vw,28rem)] lg:w-[min(30rem,56svh)]" />

        <h1 className="-mt-[clamp(2.5rem,6vw,5rem)] font-display text-[clamp(3.2rem,11vw,9.5rem)] uppercase leading-[0.9] tracking-wide text-accent-color">
          <BreathingText text={developerName} />
        </h1>

        <p className="mt-5 flex max-w-xl lg:max-w-none flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-[0.25em] text-white/85 md:text-sm">
          <span className="text-accent-color" aria-hidden="true">
            &gt;
          </span>
          {developerRoles.map((role, i) => (
            <span key={role} className="flex items-center gap-x-3">
              {i > 0 && (
                <span className="text-accent-color" aria-hidden="true">
                  /
                </span>
              )}
              {role}
            </span>
          ))}
          <span
            className="dev-caret -ml-1 text-accent-color"
            aria-hidden="true"
          >
            _
          </span>
        </p>
      </div>
    </section>
  );
};

export default Developer;
