import { creativeLinks, developerLinks } from "./Links";
import { useTheme } from "../../context/ThemeContext";
import { Magnetic } from "./MagneticCursor";

const ContactBar = () => {
  const { theme } = useTheme();
  const links = theme == "creative" ? creativeLinks : developerLinks;
  return (
    <div className="absolute inset-0 z-50 w-full h-10 flex items-center justify-center md:justify-between px-6 lg:px-8 pt-12 lg:pt-16 pointer-events-none">
      <div className="hidden md:block">
        <Magnetic
          magneticDistance={120}
          strength={0.2}
          stiffness={80}
          damping={8}
        >
          <a className="pointer-events-none" href="/#">
            <img
              className="h-16 md:h-18 lg:h-22 w-auto"
              src="https://res.cloudinary.com/don03rsnm/image/upload/f_auto,q_auto,w_400,c_limit/v1788169036/fsdgArtboard_1_copy_2_8x_q6zsw7.png"
              alt="Logo PNG"
            />
          </a>
        </Magnetic>
      </div>

      <div className="flex items-center md:items-end pointer-events-auto">
        {links.map(({ link, icon }) => (
          <Magnetic
            key={link}
            magneticDistance={120}
            strength={0.2}
            stiffness={80}
            damping={8}
          >
            <a
              className="px-10 xs:px-8 pl-0 lg:px-0 lg:pl-12"
              target="_blank"
              href={link}
            >
              <i
                className={`bi text-3xl md:text-3xl lg:text-4xl ${icon} hover:text-accent-color transition-colors duration-200 ease-in-out`}
              />
            </a>
          </Magnetic>
        ))}
      </div>
    </div>
  );
};

export default ContactBar;
