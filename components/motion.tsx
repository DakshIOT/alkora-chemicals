"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/**
 * Award-style motion layer:
 * - Lenis smooth scroll driven by GSAP's ticker (one clock), wheel only —
 *   native touch scrolling is preserved on mobile. Tuned to feel close
 *   to native, not floaty: lerp 0.14 (no fixed duration/easing tail),
 *   wheelMultiplier 1 so a wheel notch travels its normal distance,
 *   syncTouch off, anchors settle in 0.75s with a short ease-out, and
 *   inertia stops on navigation. Nested scrollers (drawer, menus) keep
 *   native scrolling via allowNestedScroll / data-lenis-prevent.
 * - [data-reveal] elements rise/fade once when they enter the viewport.
 * - .mask-line > span headline lines rise out of their masks on load.
 * - [data-parallax] elements scrub at a different rate to scroll.
 * - [data-count] numbers count up when visible.
 * - A fixed .ambient-grade layer tints the page background with the
 *   current --grade-accent (set by the shop when a category is chosen);
 *   its gradient is styled in globals.css and transitions with the var.
 *
 * Reveals re-run on route change (this effect is keyed by pathname) and
 * are bound to nodes added later (shop filtering, skeletons resolving,
 * language swaps remounting copy) via a MutationObserver. A second
 * observer watches <html lang>: when the language changes, translated
 * strings reflow the page, so ScrollTrigger positions are refreshed.
 * Everything animated is disabled under prefers-reduced-motion.
 */
export default function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      document.documentElement.classList.add("reduced-motion");
      return;
    }
    document.documentElement.classList.remove("reduced-motion");
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      // Natural, near-native feel: a responsive lerp instead of the old
      // fixed 1.1s duration, whose long easing tail felt floaty.
      lerp: 0.14,
      smoothWheel: true,
      syncTouch: false, // native touch scrolling on mobile
      wheelMultiplier: 1,
      touchMultiplier: 1,
      allowNestedScroll: true, // drawer/menu inner scroll stays native
      stopInertiaOnNavigate: true,
      anchors: {
        offset: -100, // clear the sticky header
        duration: 0.75,
        easing: (t: number) => 1 - Math.pow(1 - t, 3), // short tail
      },
    });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Elements already wired up in this effect run, so the mutation
    // observer never double-binds a reveal/parallax/counter.
    const bound = new WeakSet<HTMLElement>();
    const boundList: HTMLElement[] = [];
    const markBound = (el: HTMLElement) => {
      bound.add(el);
      boundList.push(el);
      el.dataset.motionBound = "true";
    };

    const ctx = gsap.context(() => {
      // Headline masked-line entrance
      gsap.fromTo(
        ".mask-line > span",
        { yPercent: 115 },
        { yPercent: 0, duration: 1.05, ease: "expo.out", stagger: 0.09, delay: 0.08 },
      );
      gsap.fromTo(
        "[data-hero-fade]",
        { y: 24, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.9, ease: "power3.out", stagger: 0.1, delay: 0.35 },
      );
    });

    /** Bind reveal/parallax/counter animations to any not-yet-bound nodes. */
    const bindNew = () => {
      ctx.add(() => {
        // Scroll reveals (once)
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          if (bound.has(el)) return;
          markBound(el);
          gsap.fromTo(
            el,
            { y: 34, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.9,
              ease: "expo.out",
              delay: Number(el.dataset.revealDelay || 0),
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            },
          );
        });

        // Parallax scrub
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          if (bound.has(el)) return;
          markBound(el);
          const amount = Number(el.dataset.parallax || 10);
          gsap.fromTo(
            el,
            { yPercent: -amount / 2 },
            {
              yPercent: amount / 2,
              ease: "none",
              scrollTrigger: {
                trigger: el.parentElement || el,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        });

        // Counters
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          if (bound.has(el)) return;
          markBound(el);
          const target = Number(el.dataset.count || 0);
          const obj = { v: 0 };
          gsap.to(obj, {
            v: target,
            duration: 1.6,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
            onUpdate: () => {
              el.textContent = Math.round(obj.v).toString();
            },
          });
        });
      });
    };

    bindNew();

    let refreshTimer: ReturnType<typeof setTimeout> | undefined;
    const refreshSoon = (delay = 120) => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        bindNew();
        ScrollTrigger.refresh();
      }, delay);
    };

    // Nodes added after mount (filtered product cards, recently-viewed
    // strip, translated copy) get their reveals bound too.
    let mutationTimer: ReturnType<typeof setTimeout> | undefined;
    const domObserver = new MutationObserver((mutations) => {
      const hasAnimatable = mutations.some((m) =>
        Array.from(m.addedNodes).some(
          (node) =>
            node instanceof HTMLElement &&
            (node.matches("[data-reveal], [data-parallax], [data-count]") ||
              node.querySelector("[data-reveal], [data-parallax], [data-count]")),
        ),
      );
      if (!hasAnimatable) return;
      clearTimeout(mutationTimer);
      mutationTimer = setTimeout(() => {
        bindNew();
        ScrollTrigger.refresh();
      }, 60);
    });
    domObserver.observe(document.body, { childList: true, subtree: true });

    // Language change: <html lang> flips, strings get longer/shorter and
    // every trigger position shifts — rebind anything remounted and
    // refresh once the new copy has laid out.
    const langObserver = new MutationObserver(() => {
      // Refresh immediately after layout, then once more after any
      // font/transition settling from the longer/shorter strings.
      window.requestAnimationFrame(() => {
        bindNew();
        ScrollTrigger.refresh();
      });
      refreshSoon(320);
    });
    langObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"],
    });

    const onResize = () => refreshSoon(160);
    window.addEventListener("resize", onResize, { passive: true });
    // Webfonts landing late also move trigger positions.
    document.fonts?.ready.then(() => refreshSoon(40)).catch(() => {});

    const refresh = setTimeout(() => ScrollTrigger.refresh(), 350);
    return () => {
      clearTimeout(refresh);
      clearTimeout(refreshTimer);
      clearTimeout(mutationTimer);
      domObserver.disconnect();
      langObserver.disconnect();
      window.removeEventListener("resize", onResize);
      ctx.revert();
      // Allow a future effect run (route/language remount) to rebind
      // any of these nodes that are still in the document.
      boundList.forEach((el) => delete el.dataset.motionBound);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [pathname]);

  // Fixed ambient gradient tinted by --grade-accent (see globals.css).
  // Rendered even under reduced-motion: it is a static background tint,
  // and the CSS transition is neutralised by the reduced-motion query.
  return <div className="ambient-grade" aria-hidden="true" />;
}
