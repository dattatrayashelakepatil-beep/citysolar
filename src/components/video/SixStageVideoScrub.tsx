import { useEffect, useRef, useState } from 'react';

const VIDEO_SRC = '/videos/solar-six-stage.mp4';

type SixStageVideoScrubProps = {
  /** Mutable scroll progress shared with the ScrollTrigger, read every frame. */
  progressRef: React.MutableRefObject<number>;
  onUnavailable: () => void;
};

/**
 * Scroll-scrubbed cinematic video for the six-stage energy flow.
 * A rAF loop eases currentTime toward the scroll target each frame, so both
 * slow and fast scrolling stay smooth in forward and reverse. The video
 * never autoplays. Re-encoded all-intra (keyframe per frame) for
 * frame-accurate seeking.
 */
export function SixStageVideoScrub({ progressRef, onUnavailable }: SixStageVideoScrubProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLoadedMetadata = () => setReady(true);
    const handleError = () => onUnavailable();

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('error', handleError);
    };
  }, [onUnavailable]);

  useEffect(() => {
    if (!ready) return;
    const video = videoRef.current;
    if (!video) return;

    let raf = 0;
    const tick = () => {
      if (video.duration > 0 && Number.isFinite(video.duration)) {
        const target = Math.min(0.999, Math.max(0, progressRef.current)) * video.duration;
        const diff = target - video.currentTime;
        if (Math.abs(diff) < 0.004) {
          video.currentTime = target;
        } else {
          video.currentTime += diff * 0.28;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [ready, progressRef]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0D1B2A]">
      <video
        ref={videoRef}
        src={VIDEO_SRC}
        muted
        playsInline
        preload="metadata"
        disablePictureInPicture
        aria-label="Cinematic sequence of solar energy flowing from panels through the inverter into the building, battery and grid"
        className={`h-full w-full object-cover transition-opacity duration-500 ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      />
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#F3C969]/70">
            Loading energy sequence…
          </span>
        </div>
      )}
    </div>
  );
}
