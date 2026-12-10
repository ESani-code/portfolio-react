import { useEffect, useRef } from "react";
import { cloudinary, cloudinaryPoster } from "../../lib/utils";

type VideoPlayerProps = {
  src: string;
  title: string;
};

/**
 * The lightbox's video: starts playing with sound as soon as it opens.
 * Where the browser blocks autoplay with sound (some phones), it falls
 * back to playing muted, and the controls let the viewer unmute.
 */
const VideoPlayer = ({ src, title }: VideoPlayerProps) => {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.play().catch(() => {
      video.muted = true;
      video.play().catch(() => {
        // Still blocked (e.g. data saver): the controls are there to press play
      });
    });

    // Keep drags on the controls (scrubbing, volume) from swiping the
    // lightbox. A native listener, so it runs before the swipe's own one.
    const stopDrag = (e: Event) => e.stopPropagation();
    video.addEventListener("pointerdown", stopDrag);
    return () => {
      video.removeEventListener("pointerdown", stopDrag);
      video.pause();
    };
  }, [src]);

  return (
    <video
      ref={ref}
      src={cloudinary(src, "q_auto,f_auto")}
      poster={cloudinaryPoster(src, 1280)}
      aria-label={title}
      className="max-h-[72svh] max-w-full rounded-sm bg-black"
      controls
      playsInline
      preload="auto"
    />
  );
};

export default VideoPlayer;
