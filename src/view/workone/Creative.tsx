import { useRef } from "react";
import { useInView } from "framer-motion";

import { graphics } from "./GraphicWorks";
import Carousel from "./Carousel";
import DesktopCarousel from "./DesktopCarousel";
import { cloudinary } from "../../lib/utils";

const Creative = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  const isInView = useInView(containerRef, { once: true, amount: 0.3 });

  return (
    <div>
      <div>
        <h1 className="font-bold text-accent-color text-6xl pb-12 max-xs:text-3xl max-xs:pb-5">
          Graphics
        </h1>
      </div>

      {/* Only Visible for Desktop Deveices */}
      <div ref={containerRef} className="w-full  min-h-150 hidden lg:block">
        {isInView && <DesktopCarousel />}
      </div>

      {/* Only Visible for Mobile Deveices */}
      <div className="max-xl p-4 block overflow-hidden lg:hidden">
        <Carousel>
          {graphics.map((link) => (
            <img
              key={link}
              src={cloudinary(link, "f_auto,q_auto,w_800,c_limit")}
              alt="Graphic design work"
              loading="lazy"
              decoding="async"
              className="w-full max-w-lg"
            />
          ))}
        </Carousel>
      </div>
    </div>
  );
};

export default Creative;
