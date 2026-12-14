import { useEffect, useRef, useState } from 'react';

const VIDEO_SRC = '/videos/solar-six-stage.mp4';

type SixStageVideoScrubProps = {
  scrollProgress: number;
  onUnavailable: () => void;
};

/**
 * Scroll-scrubbed cinematic video for the six-stage energy flow.
 * currentTime is driven directly by scroll progress (forward and reverse);
 * the video never autoplays.
 */
export function SixStageVideoScrub({ scrollProgress, onUnavailable }: SixStageVideoScrubProps) {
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
    const video = videoRef.current;
    if (!video || video.readyState < 1) return;
    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 5;
    const target = Math.min(0.999, Math.max(0, scrollProgress)) * duration;
    if (Math.abs(video.currentTime - target) > 0.01) {
      video.currentTime = target;
    }
  }, [scrollProgress, ready]);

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
