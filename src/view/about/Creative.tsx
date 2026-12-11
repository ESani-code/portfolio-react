import GlareHover from "../../components/GlareHover";
import ExperienceTimeline from "./ExperienceTimeline";

const Creative = () => {
  return (
    <>
      <section className="flex flex-col justify-center items-center lg:flex-row lg:justify-between gap-16 w-full text-left py-3 lg:py-8 px-4 md:px-3">
        {/* LEFT COLUMN: Profile Image */}
        <div className="w-full lg:w-1/3 flex justify-center lg:justify-start">
          {/* Desktop View */}
          <div className="relative hidden lg:block items-start w-full">
            <div className="relative w-full max-w-125 aspect-4/5">
              <GlareHover
                glareColor="#ffffff"
                glareOpacity={0.3}
                glareAngle={-30}
                glareSize={300}
                transitionDuration={800}
                playOnce={false}
                width="100%"
                height="100%"
              >
                <div className="w-full h-full z-10 absolute inset-0 pointer-events-none bg-linear-to-r from-transparent from-40% to-black/50 " />
                <img
                  src="https://res.cloudinary.com/don03rsnm/image/upload/f_auto,q_auto,w_900,c_limit/v1787506329/me-pic_n6hym0.jpg"
                  alt="Personal Picture"
                  className="w-full h-full object-cover"
                />
              </GlareHover>
            </div>
          </div>
          {/* Mobile View */}
          <div className="block lg:hidden ">
            <div className="relative w-70 sm:w-80 md:w-96 aspect-square max-w-[calc(100vw-2rem)]">
              <GlareHover
                glareColor="#ffffff"
                glareOpacity={0.3}
                glareAngle={-30}
                glareSize={300}
                transitionDuration={800}
                playOnce={false}
                width="100%"
                height="100%"
              >
                <img
                  src="https://res.cloudinary.com/don03rsnm/image/upload/f_auto,q_auto,w_900,c_limit/v1787506329/me-pic_n6hym0.jpg"
                  alt="Personal Picture"
                  className="w-full h-full object-cover"
                />
              </GlareHover>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Typography Layout (Based on Reference Image) */}
        <div className="w-full lg:w-2/3 lg:ml-3 flex flex-col relative">
          <div className="z-50 text-accent-color font-mono text-sm mb-4 lg:mb-6 font-bold tracking-widest">
            {`A little about me :)`}
          </div>

          {/* Main Large Typography */}

          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-9 lg:leading-tight lg:tracking-wider mb-8 z-99">
            A <span className="text-accent-color">Creative</span> who turns{" "}
            <span className="text-accent-color">
              ideas into real solutions.
            </span>{" "}
            Creating <span className="text-accent-color">visuals</span> to{" "}
            <span className="text-accent-color">solve</span> your problems
          </h2>

          {/* Subtext and Button (Offset to the right) */}
          {/* ml-auto pushes this block to the right side of its container on desktop */}
          <div className="md:ml-auto w-full md:w-[65%] lg:ml-1 flex flex-col items-start gap-8">
            <p className="text-sm md:text-base text-white opacity-90 leading-relaxed font-light">
              Graphic designer, Motion designer and Video editor. I create
              visuals that solve communication problems and deliver results for
              brands, events and organizations.
            </p>
          </div>
        </div>
      </section>

      {/* Experience, told as a scroll-drawn timeline */}
      <ExperienceTimeline />
    </>
  );
};

export default Creative;
