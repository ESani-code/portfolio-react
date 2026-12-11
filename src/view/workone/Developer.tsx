import StickerBoard from "./StickerBoard";

/** Developer tech stack: a board of peelable technology stickers. */
const Developer = () => {
  return (
    <section
      id="tech-stack"
      aria-labelledby="tech-stack-title"
      className="w-full px-4 py-8 text-left md:px-3 "
    >
      <div className="mb-8 flex flex-col gap-3 text-center md:text-left md:flex-row md:items-end md:justify-between">
        <div className="pl-6">
          <h2
            id="tech-stack-title"
            className="font-display text-[clamp(2.75rem,8vw,6rem)] uppercase leading-[0.9] tracking-wider"
          >
            Tools of <span className="text-accent-color">the trade.</span>
          </h2>
        </div>
        <div className="flex flex-col items-center md:items-end">
          <p className="max-w-xs text-sm md:text-right leading-relaxed tracking-[0.2em] text-white">
            The languages &amp; tools I build with. Feel free to peel them off.
          </p>
        </div>
      </div>

      <StickerBoard className="h-[clamp(26rem,64svh,38rem)] w-full" />
    </section>
  );
};

export default Developer;
