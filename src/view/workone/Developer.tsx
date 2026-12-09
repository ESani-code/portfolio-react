import StickerBoard from "./StickerBoard";

/** Developer tech stack: a board of peelable technology stickers. */
const Developer = () => {
  return (
    <section
      aria-labelledby="tech-stack-title"
      className="w-full px-4 py-16 text-left md:px-3 lg:py-24"
    >
      <div className="mb-8 flex flex-col gap-3 md:mb-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-4 font-mono text-sm font-bold tracking-widest text-accent-color">
            // Tech Stack
          </p>
          <h2
            id="tech-stack-title"
            className="font-display text-[clamp(2.75rem,8vw,6rem)] uppercase leading-[0.9] tracking-wider"
          >
            Tools of <span className="text-accent-color">the trade.</span>
          </h2>
        </div>
        <p className="max-w-xs font-mono text-xs uppercase leading-relaxed tracking-[0.2em] text-white/50">
          The languages &amp; tools I build with. Go on, peel one off.
        </p>
      </div>

      <StickerBoard className="h-[clamp(26rem,64svh,38rem)] w-full" />
    </section>
  );
};

export default Developer;
