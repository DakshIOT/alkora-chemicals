"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { QuoteButton } from "./quote-modal";
import { asset } from "@/lib/base";

/**
 * Home hero slider — 3 short-copy slides, each with its own ambient video.
 *
 * Slide 1 keeps the Excel headline as the page H1 (SEO); slides 2–3 use
 * H2s. Copy is deliberately short (6-word headlines, ~19-word paras) — the
 * full Excel introduction sits in the intro band below the hero.
 *
 * Behaviour: crossfading media with a slow Ken-Burns drift, masked line
 * reveals for the headline, ~6s autoplay on desktop / 3s on mobile
 * (video card sits below the copy there) with a progress indicator,
 * prev/next arrows, swipe on touch, full keyboard support, and autoplay
 * pauses on hover, focus, manual interaction (15s hold), hidden tab and
 * when the hero is scrolled out of view. Reduced-motion and data-saver
 * visitors get a static poster and manual navigation only.
 */

const AUTOPLAY_MS = 6000;
const MOBILE_AUTOPLAY_MS = 3000;
const INTERACTION_HOLD_MS = 15000;
const MOBILE_INTERACTION_HOLD_MS = 6000;
const MOBILE_QUERY = "(max-width: 760px)";

type Slide = {
  eyebrow: string;
  titleLines: string[];
  sub: string;
  /** Four linked topic chips under the copy — a single auto-width
      row on desktop, an equal 2x2 grid on mobile, so every slide
      carries the same visual weight with no orphan chip. */
  chips: Array<{ label: string; href: string }>;
  image: string;
  video: string;
  imageAlt: string;
};

const SLIDES: Slide[] = [
  {
    eyebrow: "Alkora Chemicals · Resin Manufacturer, India",
    titleLines: ["Advanced Resin Solutions for", "Industrial Applications"],
    sub: "Alkyd, Epoxy and Polyester Resins with Amine Hardeners for paints, coatings, construction and marine.",
    chips: [
      { label: "Alkyd Resins", href: "/products/alkyd-resins" },
      { label: "Epoxy Resins", href: "/products/epoxy-resins" },
      { label: "Polyester Resins", href: "/products/polyester-resins" },
      { label: "Amine Hardeners", href: "/products/amine-hardeners" },
    ],
    image: "/images/alkora/hero.jpg",
    video: "/videos/alkora/hero-pour.mp4",
    imageAlt: "Amber resin pouring into a steel vessel at Alkora Chemicals",
  },
  {
    eyebrow: "Alkyd · Epoxy · Polyester · Amine Hardeners",
    titleLines: ["Built for Coatings,", "Flooring & Composites"],
    sub: "Twenty grades for adhesion, chemical resistance, gloss and durability in protective and industrial systems.",
    chips: [
      { label: "Epoxy Flooring", href: "/applications#epoxy-flooring" },
      { label: "Protective Coatings", href: "/industries#protective-coatings" },
      { label: "Marine Coatings", href: "/applications#marine-protective-coatings" },
      { label: "FRP Composites", href: "/industries#frp-composites" },
    ],
    image: "/images/alkora/hero-slide-epoxy.jpg",
    video: "/videos/alkora/hero-epoxy-coating.mp4",
    imageAlt: "Amber epoxy resin being spread as an industrial floor coating",
  },
  {
    eyebrow: "Quality & Technical Support",
    titleLines: ["Tested Batches.", "Expert Guidance."],
    sub: "Batch-wise lab testing, TDS / SDS support and grade-selection help — share your application, get quoted.",
    chips: [
      { label: "Quality Testing", href: "/quality-manufacturing" },
      { label: "Formulation Help", href: "/technical-resources" },
      { label: "TDS & SDS", href: "/technical-resources" },
      { label: "Expert Guidance", href: "/contact" },
    ],
    image: "/images/alkora/hero-slide-lab.jpg",
    video: "/videos/alkora/hero-quality-lab.mp4",
    imageAlt: "Pipette adding a resin sample to a flask in the Alkora quality laboratory",
  },
];

export default function HeroSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const progressRef = useRef<HTMLSpanElement>(null);
  const touchX = useRef<number | null>(null);

  // Pause sources tracked in refs so the rAF autoplay loop always sees
  // current values without re-subscribing.
  const hoverRef = useRef(false);
  const focusRef = useRef(false);
  const inViewRef = useRef(true);
  const holdUntilRef = useRef(0);
  const reducedRef = useRef(false);
  const isMobileRef = useRef(false);
  const saveDataRef = useRef(false);
  const activeRef = useRef(0);
  activeRef.current = active;

  const go = useCallback((index: number, manual = false) => {
    const next = ((index % SLIDES.length) + SLIDES.length) % SLIDES.length;
    if (manual) {
      holdUntilRef.current =
        Date.now() +
        (isMobileRef.current ? MOBILE_INTERACTION_HOLD_MS : INTERACTION_HOLD_MS);
    }
    setActive(next);
  }, []);

  const step = useCallback(
    (dir: 1 | -1) => go(activeRef.current + dir, true),
    [go],
  );

  // Mobile layout (video card below copy) auto-slides every 3s.
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const apply = () => {
      isMobileRef.current = mq.matches;
      setIsMobile(mq.matches);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Reduced-motion / data-saver detection (live-updating).
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      reducedRef.current = mq.matches;
      setReduced(mq.matches);
    };
    apply();
    saveDataRef.current = Boolean(
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData,
    );
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Track whether the hero is on screen (pause autoplay + video off-screen).
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Play only the active slide's video; poster stays underneath so a
  // blocked autoplay (iOS Low Power Mode) still looks right.
  useEffect(() => {
    videoRefs.current.forEach((video, i) => {
      if (!video) return;
      video.muted = true;
      video.playsInline = true;
      if (
        i === active &&
        !reducedRef.current &&
        !saveDataRef.current &&
        document.visibilityState === "visible"
      ) {
        // Restart with the slide so copy and video stay in sync
        // (mobile slides advance at 3s, inside the 6s video loop).
        try {
          video.currentTime = 0;
        } catch {
          /* metadata not ready yet; play() still starts from 0 */
        }
        video.play().catch(() => {
          /* poster remains; retried on next slide change / interaction */
        });
      } else {
        video.pause();
      }
    });
  }, [active, reduced]);

  // Autoplay loop with progress bar. Elapsed time only accumulates while
  // nothing is pausing us, so hover/focus/hidden/hold freeze both the
  // timer and the progress fill in sync.
  useEffect(() => {
    if (reduced) {
      if (progressRef.current) progressRef.current.style.transform = "scaleX(0)";
      setPaused(true);
      return;
    }
    const autoplayMs = isMobile ? MOBILE_AUTOPLAY_MS : AUTOPLAY_MS;
    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    const frame = (now: number) => {
      const dt = now - last;
      last = now;
      const isPaused =
        hoverRef.current ||
        focusRef.current ||
        !inViewRef.current ||
        document.visibilityState !== "visible" ||
        Date.now() < holdUntilRef.current;
      setPaused((p) => (p === isPaused ? p : isPaused));
      if (!isPaused) {
        elapsed += dt;
        if (elapsed >= autoplayMs) {
          elapsed = 0;
          go(activeRef.current + 1);
        }
      }
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${Math.min(1, elapsed / autoplayMs)})`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // `active` resets the elapsed clock on every slide change;
    // `isMobile` re-times autoplay when crossing the breakpoint.
  }, [active, reduced, go, isMobile]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    } else if (e.key === "Home") {
      e.preventDefault();
      go(0, true);
    } else if (e.key === "End") {
      e.preventDefault();
      go(SLIDES.length - 1, true);
    }
  };

  return (
    <section
      ref={sectionRef}
      className="hero hero--tall hero-slider"
      role="region"
      aria-roledescription="carousel"
      aria-label="Alkora Chemicals highlights"
      onMouseEnter={() => {
        hoverRef.current = true;
      }}
      onMouseLeave={() => {
        hoverRef.current = false;
      }}
      onFocus={() => {
        focusRef.current = true;
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          focusRef.current = false;
        }
      }}
      onKeyDown={onKeyDown}
      onTouchStart={(e) => {
        touchX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const start = touchX.current;
        touchX.current = null;
        if (start === null) return;
        const dx = (e.changedTouches[0]?.clientX ?? start) - start;
        if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
      }}
    >
      {/* Media layers — crossfade + slow drift, only the active video plays */}
      <div className="hero-media" aria-hidden="true">
        {SLIDES.map((slide, i) => (
          <div
            key={slide.video}
            className={`hs-media${i === active ? " hs-media--active" : ""}`}
          >
            <Image
              src={asset(slide.image)}
              alt=""
              fill
              sizes="100vw"
              priority={i === 0}
              loading={i === 0 ? undefined : "eager"}
            />
            <video
              ref={(el) => {
                videoRefs.current[i] = el;
              }}
              className="hs-video"
              src={asset(slide.video)}
              poster={asset(slide.image)}
              muted
              loop
              playsInline
              preload={i === 0 ? "auto" : "metadata"}
              tabIndex={-1}
            />
          </div>
        ))}
        <div className="hero-scrim hs-scrim" />
      </div>

      <div className="container hero-inner hs-inner">
        {/* All slides share one grid cell, so height is fixed by the
            tallest slide and switching never shifts layout (no CLS). */}
        <div className="hs-slides">
          {SLIDES.map((slide, i) => {
            const isActive = i === active;
            const TitleTag = i === 0 ? "h1" : "h2";
            return (
              <div
                key={slide.eyebrow}
                className={`hs-slide${isActive ? " hs-slide--active" : ""}`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${SLIDES.length}: ${slide.titleLines.join(" ")}`}
                aria-hidden={!isActive}
              >
                <p className="eyebrow eyebrow--light hs-eyebrow">{slide.eyebrow}</p>
                <TitleTag className="hero-title hs-title">
                  {slide.titleLines.map((line, li) => (
                    <span className="hs-mask" key={line}>
                      <span className={li === slide.titleLines.length - 1 ? "accent" : undefined} style={{ transitionDelay: `${li * 90}ms` }}>{line}</span>
                    </span>
                  ))}
                </TitleTag>
                <p className="hero-sub hs-sub">{slide.sub}</p>
                <ul className="hs-chips" aria-label="Explore related topics">
                  {slide.chips.map((chip) => (
                    <li key={chip.label}>
                      <Link
                        href={chip.href}
                        className="hs-chip"
                        tabIndex={isActive ? 0 : -1}
                      >
                        <span className="hs-chip-dot" aria-hidden="true" />
                        {chip.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <span className="sr-only">{slide.imageAlt}</span>
              </div>
            );
          })}
        </div>

        <div className="hero-ctas hs-ctas">
          <Link href="/products" className="btn btn--orange">
            Explore Products →
          </Link>
          <QuoteButton className="btn btn--outline-light">
            Request a Quote
          </QuoteButton>
        </div>

        <ul className="hs-mobile-chips" aria-label="Explore related topics">
          {SLIDES[active].chips.map((chip) => (
            <li key={chip.label}>
              <Link href={chip.href} className="hs-chip">
                <span className="hs-chip-dot" aria-hidden="true" />
                {chip.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hs-controls">
          <div className="hs-dots" role="tablist" aria-label="Choose slide">
            {SLIDES.map((slide, i) => (
              <button
                key={slide.eyebrow}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-label={`Slide ${i + 1}: ${slide.titleLines.join(" ")}`}
                className={`hs-dot${i === active ? " hs-dot--active" : ""}`}
                onClick={() => go(i, true)}
              >
                <span className="hs-dot-track">
                  {i === active && (
                    <span ref={progressRef} className="hs-dot-fill" />
                  )}
                </span>
              </button>
            ))}
          </div>
          <div className="hs-arrows">
            <button
              type="button"
              className="hs-arrow"
              aria-label="Previous slide"
              onClick={() => step(-1)}
            >
              ←
            </button>
            <button
              type="button"
              className="hs-arrow"
              aria-label="Next slide"
              onClick={() => step(1)}
            >
              →
            </button>
          </div>
          <span className="hs-count" aria-hidden="true">
            {String(active + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}
            {paused && !reduced ? " · paused" : ""}
          </span>
        </div>
      </div>
    </section>
  );
}
