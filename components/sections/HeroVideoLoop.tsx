"use client";

import { useEffect, useRef } from "react";

const VIDEO_SRC = "/videos/hero-autumn.mp4";

/**
 * Seamless background video loop. Two copies of the same clip take turns:
 * as the active copy approaches its final seconds, the standby copy starts
 * from frame 0 underneath and cross-dissolves in, then the roles swap.
 * The hard cut at the loop point is never visible.
 */
export default function HeroVideoLoop() {
  const videoARef = useRef<HTMLVideoElement>(null);
  const videoBRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const videoA = videoARef.current;
    const videoB = videoBRef.current;
    if (!videoA || !videoB) return;

    // Unmuted autoplay is blocked by browsers, and the JSX `muted` prop
    // doesn't always survive hydration — set it on the element directly.
    videoA.muted = true;
    videoB.muted = true;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) {
      videoA.style.opacity = "1";
      videoA.pause();
      return;
    }

    const videos = [videoA, videoB];
    let activeIdx = 0;
    let handoffStarted = false;
    let rafId: number;

    videoA.play().catch(() => {});

    const tick = () => {
      rafId = requestAnimationFrame(tick);

      const active = videos[activeIdx];
      const standby = videos[1 - activeIdx];
      const duration = active.duration;
      if (!duration || Number.isNaN(duration)) return;

      // Fade window sized relative to clip length, capped so short clips
      // don't spend most of their runtime mid-crossfade.
      const crossfade = Math.min(1.2, duration * 0.15);
      const remaining = duration - active.currentTime;

      if (remaining <= crossfade || active.ended) {
        if (!handoffStarted) {
          handoffStarted = true;
          standby.currentTime = 0;
          standby.play().catch(() => {});
        }

        const t = Math.min(1, Math.max(0, 1 - remaining / crossfade));
        standby.style.opacity = String(active.ended ? 1 : t);
        active.style.opacity = String(active.ended ? 0 : 1 - t);

        if (active.ended || t >= 1) {
          active.style.opacity = "0";
          standby.style.opacity = "1";
          active.pause();
          activeIdx = 1 - activeIdx;
          handoffStarted = false;
        }
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    >
      <video
        ref={videoARef}
        className="absolute inset-x-0 top-0 h-[125%] w-full object-cover object-top [filter:contrast(1.08)_saturate(1.18)_brightness(1.03)]"
        style={{ opacity: 1 }}
        src={VIDEO_SRC}
        muted
        playsInline
        autoPlay
        preload="auto"
      />
      <video
        ref={videoBRef}
        className="absolute inset-x-0 top-0 h-[125%] w-full object-cover object-top [filter:contrast(1.08)_saturate(1.18)_brightness(1.03)]"
        style={{ opacity: 0 }}
        src={VIDEO_SRC}
        muted
        playsInline
        preload="auto"
      />
      <div className="absolute inset-0 bg-background/35" />
      {/* Fade the bottom edge into the page background so the hero doesn't
          end on a hard video seam. */}
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-background" />
    </div>
  );
}
