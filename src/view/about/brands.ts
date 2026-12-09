import chowcheck from "../../logos/chowcheck.svg";
import cufs from "../../logos/cufs.svg";
import devspace from "../../logos/devspace.svg";
import echo from "../../logos/echo.svg";
import lightmedia from "../../logos/lightmedia.svg";
import monirates from "../../logos/monirates.svg";
import soundclaz from "../../logos/soundclaz.svg";
import tedxCuClub from "../../logos/tedx-cu-club.svg";
import upskillLabs from "../../logos/upskill-labs.svg";
import vrox from "../../logos/vrox.svg";

/**
 * Brands, companies and associations shown in the logo carousel.
 * Every logo in src/logos is a pure-white SVG, so they share one colour
 * treatment. `wide` marks wordmarks: they get a shorter height so their
 * visual weight matches the square marks.
 */
export type Brand = {
  name: string;
  logo: string;
  wide?: boolean;
};

export const brands: Brand[] = [
  { name: "Lightmedia", logo: lightmedia },
  { name: "Monirates", logo: monirates, wide: true },
  { name: "TEDx Covenant University Club", logo: tedxCuClub, wide: true },
  { name: "CUFS", logo: cufs, wide: true },
  { name: "Soundclaz", logo: soundclaz },
  { name: "DevSpace", logo: devspace, wide: true },
  { name: "VROX", logo: vrox, wide: true },
  { name: "Upskill Labs", logo: upskillLabs },
  { name: "ChowCheck", logo: chowcheck, wide: true },
  { name: "Echo", logo: echo, wide: true },
];
