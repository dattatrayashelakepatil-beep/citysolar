import { useEffect, useRef, useState } from 'react';

const DESKTOP_SRC = '/videos/hero-solar-orbit.mp4';
const MOBILE_SRC = '/videos/hero-solar-orbit-540.mp4';
const POSTER_SRC = '/videos/hero-solar-orbit-poster.jpg';

type HeroVideoProps = {
  /** Called when the footage cannot load, so the parent can fall back to the 3D scene. */
  onUnavailable: () => void;
};

/**
 * Full-bleed cinematic hero footage: a real drone orbit over a rooftop solar array.
 * Muted, looping, decorative background video. It pauses when the tab is hidden
 * or the hero has scrolled out of view, and loads a lighter 540p cut on phones.
 */
export function HeroVideo({ onUnavailable }: HeroVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [src] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
      ? MOBILE_SRC
      : DESKTOP_SRC,
  );
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;
    const tryPlay = () => {
      if (cancelled) return;
      video.play().catch(() => {
        // Autoplay can be refused (for example low-power mode). The poster stays visible.
      });
    };

    const handleReady = () => {
      setReady(true);
      tryPlay();
    };
    const handleError = () => onUnavailable();

    video.addEventListener('loadeddata', handleReady);
    video.addEventListener('error', handleError);
    if (video.readyState >= 2) handleReady();

    const onVisibility = () => {
      if (document.hidden) video.pause();
      else tryPlay();
    };
    document.addEventListener('visibilitychange', onVisibility);

    // Pause playback once the hero is scrolled away; resume when it is back.
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) tryPlay();
        else video.pause();
      },
      { threshold: 0.05 },
    );
    observer.observe(video);

    return () => {
      cancelled = true;
      video.removeEventListener('loadeddata', handleReady);
      video.removeEventListener('error', handleError);
      document.removeEventListener('visibilitychange', onVisibility);
      observer.disconnect();
    };
  }, [onUnavailable]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0D1B2A]" aria-hidden="true">
      <img
        src={POSTER_SRC}
        alt=""
        className="absolute inset-0 h-full w-full scale-105 object-cover"
        decoding="async"
        fetchPriority="high"
      />
      <video
        ref={videoRef}
        src={src}
        poster={POSTER_SRC}
        muted
        loop
        playsInline
        autoPlay
        preload="auto"
        disablePictureInPicture
        tabIndex={-1}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
