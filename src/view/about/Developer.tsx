import CodeEditor from "../../components/CodeEditor";
import { aboutFiles } from "./aboutFiles";

/**
 * Developer About: bio, experience, education and certifications, browsed
 * as files in an IDE-style window. Content lives in devProfile.ts.
 */
const Developer = () => {
  return (
    <section
      aria-labelledby="dev-about-title"
      className="w-full px-4 py-4 text-left md:px-3 lg:py-8"
    >
      <div className="mb-6 flex flex-col gap-3 md:mb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-4 font-mono text-center md:text-left text-sm font-bold tracking-widest text-accent-color">
            About Me
          </p>
          <h2
            id="dev-about-title"
            className="font-display text-[clamp(2.75rem,8vw,6rem)] text-center md:text-left uppercase leading-[0.9] tracking-wider"
          >
            Behind the <span className="text-accent-color">code.</span>
          </h2>
        </div>
        <div className="flex flex-col items-center ">
          <p className="max-w-sm font-mono text-xs uppercase text-center md:text-left leading-relaxed tracking-[0.2em] text-white/50">
            Open a file to read about my experience, education &amp;
            certifications.
          </p>
        </div>
      </div>

      <CodeEditor
        files={aboutFiles}
        title="~/emmanuel-sani/about"
        folder="about"
        className="w-full"
      />
    </section>
  );
};

export default Developer;
