"use client";

import { useEffect, useRef } from "react";
import { asset } from "@/lib/base";

/**
 * Ambient background video with two playback modes:
 *
 * - Scroll-scrubbed (default, `scrub`): on desktop-class devices
 *   (fine pointer, viewport >= 900px) with no reduced-motion / data-saver
 *   preference, autoplay is paused and the video's currentTime is mapped
 *   to the element's progress through the viewport, smoothed with a lerp
 *   inside an rAF-throttled scroll handler. Scrolling down plays the clip
 *   forwards, scrolling up rewinds it.
 * - Autoplay fallback: mobile / coarse pointer / narrow viewport,
 *   reduced-motion, or data-saver keep the classic muted inline autoplay
 *   loop, playing only while on screen. Reduced-motion and data-saver
 *   actually suppress playback entirely, leaving the poster.
 *
 * The poster image stays underneath, so a blocked autoplay or a video
 * that has not buffered enough to seek still looks right.
 * Pass `scrub={false}` to force the autoplay loop everywhere.
 */
export function AmbientVideo({
  src,
  poster,
  className,
  scrub = true,
}: {
  src: string;
  poster: string;
  className?: string;
  /** Scroll-scrub on desktop; autoplay loop elsewhere. Defaults to true. */
  scrub?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopMq = window.matchMedia("(pointer: fine) and (min-width: 900px)");
    const saveData = () =>
      Boolean(
        (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData,
      );

    video.muted = true;
    video.playsInline = true;

    let cleanupMode: (() => void) | undefined;

    const setup = () => {
      cleanupMode?.();
      cleanupMode = undefined;

      const reduced = reducedMq.matches;
      const dataSaver = saveData();

      // Reduced-motion / data-saver: poster only, never play or scrub.
      if (reduced || dataSaver) {
        video.pause();
        video.dataset.scrub = "off";
        return;
      }

      if (scrub && desktopMq.matches) {
        cleanupMode = setupScrub(video);
      } else {
        cleanupMode = setupAutoplay(video);
      }
    };

    setup();
    // Re-evaluate if the device crosses the desktop breakpoint or the
    // user toggles reduced-motion mid-session.
    desktopMq.addEventListener("change", setup);
    reducedMq.addEventListener("change", setup);
    return () => {
      desktopMq.removeEventListener("change", setup);
      reducedMq.removeEventListener("change", setup);
      cleanupMode?.();
    };
  }, [scrub, src]);

  return (
    <video
      ref={ref}
      className={`${className ?? ""}${scrub ? " ambient-video--scrub" : ""}`.trim()}
      src={asset(src)}
      poster={asset(poster)}
      muted
      loop
      playsInline
      autoPlay
      preload="metadata"
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}

/** Desktop scroll-scrubbed playback. Returns a cleanup function. */
function setupScrub(video: HTMLVideoElement): () => void {
  video.dataset.scrub = "on";
  video.pause();
  video.loop = false;
  // Seeking needs more than metadata buffered to stay smooth.
  video.preload = "auto";

  let inView = false;
  let raf = 0;
  let targetTime = 0;
  let displayedTime = Number.isFinite(video.currentTime) ? video.currentTime : 0;

  const viewportProgress = () => {
    const rect = video.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    // 0 when the element's top reaches the bottom of the viewport,
    // 1 when its bottom leaves the top.
    const progress = (vh - rect.top) / (vh + rect.height);
    return Math.min(1, Math.max(0, progress));
  };

  const updateTarget = () => {
    const duration = video.duration;
    if (!Number.isFinite(duration) || duration <= 0) return;
    // Stay a hair before the end so the clip never fires `ended`.
    targetTime = viewportProgress() * Math.max(0, duration - 0.05);
  };

  const frame = () => {
    raf = 0;
    if (!inView || document.visibilityState !== "visible") return;
    updateTarget();
    // Smooth lerp toward the scroll-implied time.
    displayedTime += (targetTime - displayedTime) * 0.14;
    if (Math.abs(targetTime - displayedTime) < 0.015) {
      displayedTime = targetTime;
    }
    if (
      Number.isFinite(video.duration) &&
      video.duration > 0 &&
      Math.abs(video.currentTime - displayedTime) > 0.02 &&
      !video.seeking
    ) {
      try {
        video.currentTime = displayedTime;
      } catch {
        // Seeking can throw before metadata is ready; next frame retries.
      }
    }
    // Keep easing until we have settled on the target.
    if (Math.abs(targetTime - displayedTime) >= 0.015) schedule();
  };

  const schedule = () => {
    if (!raf) raf = window.requestAnimationFrame(frame);
  };

  const onScrollOrResize = () => schedule();
  const onLoadedMetadata = () => {
    displayedTime = video.currentTime || 0;
    updateTarget();
    // Jump straight to the scroll-implied frame on first paint rather
    // than easing in from 0 (matters when landing mid-page).
    displayedTime = targetTime;
    schedule();
  };
  const onVisibility = () => {
    if (document.visibilityState === "visible") schedule();
    else if (raf) {
      window.cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        inView = entry.isIntersecting;
        if (inView) {
          video.pause();
          schedule();
        } else if (raf) {
          window.cancelAnimationFrame(raf);
          raf = 0;
        }
      }
    },
    { threshold: 0.05 },
  );
  io.observe(video);

  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  video.addEventListener("loadedmetadata", onLoadedMetadata);
  video.addEventListener("loadeddata", onLoadedMetadata);
  if (video.readyState >= 1) onLoadedMetadata();

  return () => {
    io.disconnect();
    window.removeEventListener("scroll", onScrollOrResize);
    window.removeEventListener("resize", onScrollOrResize);
    document.removeEventListener("visibilitychange", onVisibility);
    video.removeEventListener("loadedmetadata", onLoadedMetadata);
    video.removeEventListener("loadeddata", onLoadedMetadata);
    if (raf) window.cancelAnimationFrame(raf);
    video.loop = true;
  };
}

/** Muted inline autoplay loop, playing only while on screen. */
function setupAutoplay(video: HTMLVideoElement): () => void {
  video.dataset.scrub = "off";
  video.loop = true;
  let inView = false;
  const tryPlay = () => {
    if (!inView || document.visibilityState !== "visible") return;
    video.muted = true;
    video.playsInline = true;
    video.play().catch(() => {
      // Autoplay blocked (e.g. iOS Low Power Mode): poster stays visible;
      // retry once on the first user interaction below.
    });
  };
  const onInteract = () => tryPlay();
  const onVisibility = () =>
    document.visibilityState === "visible" ? tryPlay() : video.pause();
  window.addEventListener("pointerdown", onInteract, { passive: true });
  window.addEventListener("touchstart", onInteract, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        inView = entry.isIntersecting;
        if (inView) tryPlay();
        else video.pause();
      }
    },
    { threshold: 0.15 },
  );
  io.observe(video);
  return () => {
    io.disconnect();
    window.removeEventListener("pointerdown", onInteract);
    window.removeEventListener("touchstart", onInteract);
    document.removeEventListener("visibilitychange", onVisibility);
    video.pause();
  };
}
