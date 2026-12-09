import type { CSSProperties } from "react";
import { cn } from "../../lib/utils";
import { brands, type Brand } from "./brands";
import "../../styles/LogoCarousel.css";

/*
 * Infinite logo carousel for the brands I've worked with.
 *
 * The list is rendered twice in one track; the track slides left by
 * exactly half its width and loops, so the seam is invisible. It is a pure
 * CSS transform animation (compositor-only, no JS per frame), and it keeps
 * moving at the same speed while a logo is hovered: the hover effect lives
 * on the logo itself, never on the track.
 */

/** Seconds per logo; the full loop scales with the number of brands. */
const SECONDS_PER_LOGO = 4;

const LogoItem = ({ brand, hidden }: { brand: Brand; hidden?: boolean }) => (
  <li className="logo-carousel__item" aria-hidden={hidden || undefined}>
    <img
      src={brand.logo}
      alt={hidden ? "" : brand.name}
      title={brand.name}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={cn(
        "logo-carousel__logo",
        brand.wide ? "h-8 md:h-10" : "h-10 md:h-12",
      )}
    />
  </li>
);

const LogoCarousel = ({ className }: { className?: string }) => (
  <div
    className={cn("logo-carousel", className)}
    style={
      {
        "--logo-carousel-duration": `${brands.length * SECONDS_PER_LOGO}s`,
      } as CSSProperties
    }
  >
    <ul className="logo-carousel__track" aria-label="Brands I've worked with">
      {brands.map((brand) => (
        <LogoItem key={brand.name} brand={brand} />
      ))}
      {/* Second copy completes the loop; hidden from screen readers */}
      {brands.map((brand) => (
        <LogoItem key={`${brand.name}-copy`} brand={brand} hidden />
      ))}
    </ul>
  </div>
);

export default LogoCarousel;
