import ErrorBoundary from "../../components/ErrorBoundary";
import HalftoneReveal from "../../components/HalftoneReveal";
import BlurText from "../../components/ui/BlurText";
import TextType from "../../components/ui/TextType";
import ContactBar from "./ContactBar";

/**
 * Creative hero. The Mona Lisa halftone artwork owns the centre of the screen;
 * all text sits in the corners: logo & socials across the top (ContactBar),
 * name bottom-left, roles bottom-right.
 */
const Creative = () => {
  return (
    <section className="relative w-full min-h-svh overflow-hidden">
      <ContactBar />
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none lg:pointer-events-auto">
        <ErrorBoundary name="HalftoneReveal">
          <HalftoneReveal
            src="https://res.cloudinary.com/don03rsnm/image/upload/f_auto,q_auto,w_1600,c_limit/v1787397958/Screenshot_2025-05-23_142812_h4vaay.png"
            inkColor="#120D07"
            paperColor="#ffffff"
            mode="mono"
            dotDensity={110}
            angle={45}
            revealRadius={0.3}
            dotSize={1.0}
            shape="line"
            contrast={1}
            invert={false}
            edge={0.76}
            follow={0.07}
            idleReveal={0}
            trigger="hover"
          />
        </ErrorBoundary>
      </div>

      {/* Soft fade behind the bottom corners keeps the text legible without hiding the artwork */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-1/2 bg-linear-to-t from-black/70 via-black/25 to-transparent" />

      {/* Bottom corners */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 text-left flex flex-col gap-5 md:flex-row md:items-end md:justify-between px-6 lg:px-8 pb-28 lg:pb-10">
        {/* Bottom-left: name */}
        <div className="text-left">
          <BlurText
            text="Sani"
            delay={90}
            animateBy="letters"
            direction="top"
            className="font-display uppercase leading-[0.82] text-[24vw] md:text-[15vw] lg:text-[11vw] text-accent-color"
          />
          <BlurText
            text="Emmanuel"
            delay={90}
            animateBy="letters"
            direction="bottom"
            className="font-display uppercase leading-[0.82] text-[24vw] md:text-[15vw] lg:text-[11vw] text-accent-color"
          />
        </div>

        {/* Bottom-right: roles */}
        <div className="flex flex-col gap-2 md:items-end md:text-right md:pb-3">
          {/* <span className="font-mono text-[11px] md:text-xs uppercase tracking-[0.3em] text-white/70">
            I am a
          </span> */}
          <div className="font-display uppercase leading-none text-4xl md:text-5xl lg:text-6xl text-white">
            <TextType
              text={[
                "Graphic Designer",
                "Motion Designer",
                "UI Animator",
                "Media Enthusiast",
                "Creative & much more....",
              ]}
              typingSpeed={50}
              pauseDuration={2400}
              showCursor
              cursorCharacter="|"
              deletingSpeed={50}
              cursorBlinkDuration={0.5}
            />
          </div>
          <span className="font-mono text-[11px] md:text-[15px] uppercase tracking-[0.2em] text-white font-bold">
            Portfolio {new Date().getFullYear()}
          </span>
        </div>
      </div>
    </section>
  );
};

export default Creative;
