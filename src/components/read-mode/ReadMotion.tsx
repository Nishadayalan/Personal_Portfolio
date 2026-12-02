"use client";
/**
 * Read-mode motion director. Loaded after hydration (dynamic import of GSAP +
 * Lenis) so it never blocks first paint. Everything keys off data-attributes
 * rendered by the server components:
 *   [data-scene] [data-depth]  scroll parallax per layer
 *   [data-sign]                sticky sign "flip" on section enter
 *   [data-split]               SplitText step-reveal of section titles
 *   [data-crt]                 CRT power-on for project screens
 *   [data-drop]                shop items drop onto shelves
 *   [data-gate]                torii gates light up as you climb (scroll check, no GSAP)
 *   .prop--train / [data-ekimei]  hero arrival sequence
 *   [data-light]               lights switch on one by one on theme change
 * With prefers-reduced-motion: nothing here runs (CSS shows final states).
 */
import { useEffect } from "react";

export function ReadMotion() {
  // Journey torii gates light up as you pass them (and dim again when you scroll back up).
  // A rAF-throttled scroll check, independent of GSAP; the "line" is 70% down the viewport.
  // (IntersectionObserver missed anchor jumps that skip straight past the line.)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // CSS shows them lit
    const gates = Array.from(document.querySelectorAll<HTMLElement>("[data-gate]"));
    if (!gates.length) return;
    document.documentElement.classList.add("gates-ready");
    let queued = false;
    const update = () => {
      queued = false;
      const line = window.innerHeight * 0.7;
      for (const g of gates) g.classList.toggle("is-lit", g.getBoundingClientRect().top < line);
    };
    const onScroll = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.documentElement.classList.remove("gates-ready");
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cleanup = () => {};
    let cancelled = false;

    (async () => {
      const [{ gsap }, { ScrollTrigger }, { SplitText }, { default: Lenis }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("gsap/SplitText"),
        import("lenis"),
      ]);
      // Measure only once layout is final (fonts + images). Creating ScrollTriggers while
      // the page is still reflowing caused an intermittent refresh error that aborted setup.
      if (document.readyState !== "complete")
        await new Promise<void>((r) => window.addEventListener("load", () => r(), { once: true }));
      await document.fonts.ready;
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger, SplitText);
      document.documentElement.classList.add("motion-ready");

      // --- Lenis smooth scroll, driven by GSAP's ticker
      const lenis = new Lenis({ anchors: { offset: -56 }, lerp: 0.12 });
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      /** run one animation block; a failure in one must never disable the others */
      const safe = (name: string, fn: () => void) => {
        try {
          fn();
        } catch (err) {
          console.warn(`[ReadMotion] ${name} skipped`, err);
        }
      };

      const ctx = gsap.context(() => {
        const S = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue("--s")) || 2;

        // --- Hero: train arrives, avatar steps out, train departs, sign drops
        safe("hero", () => {
          const train = document.querySelector<HTMLElement>(".hero .prop--train");
          const avatar = document.querySelector<HTMLElement>(".hero [data-avatar]");
          const sign = document.querySelector<HTMLElement>("[data-ekimei]");
          if (train) {
            const tl = gsap.timeline({ delay: 0.2 });
            tl.set(avatar, { autoAlpha: 0 })
              .set(sign, { yPercent: -140, autoAlpha: 0 })
              .from(train, { x: () => window.innerWidth, duration: 1.8, ease: "expo.out" })
              .to(train, { y: () => S(), duration: 0.12, ease: "steps(1)", yoyo: true, repeat: 1 }) // brake jolt
              .to(avatar, { autoAlpha: 1, duration: 0.3, ease: "steps(3)" }, "+=0.25")
              .to(train, { x: () => -window.innerWidth * 1.2, duration: 1.6, ease: "power2.in" }, "+=0.35")
              .to(sign, { yPercent: 0, autoAlpha: 1, duration: 0.7, ease: "bounce.out" }, "-=1.0");
          }
        });

        // --- Scroll parallax: layers drift horizontally (walking feel) and slightly vertically
        safe("parallax", () => {
          gsap.utils.toArray<HTMLElement>("[data-scene]").forEach((scene) => {
            scene.querySelectorAll<HTMLElement>("[data-depth]").forEach((layer) => {
              const d = parseFloat(layer.dataset.depth || "0");
              if (!d) return;
              gsap.fromTo(
                layer,
                { x: () => 60 * d * S() },
                {
                  x: () => -60 * d * S(),
                  ease: "none",
                  scrollTrigger: { trigger: scene, start: "top bottom", end: "bottom top", scrub: true },
                },
              );
            });
          });
        });

        // --- Section titles: stepped char reveal + sign flip
        safe("signs", () => {
          gsap.utils.toArray<HTMLElement>("[data-sign]").forEach((sign) => {
            const title = sign.querySelector<HTMLElement>("[data-split]");
            const tl = gsap.timeline({ scrollTrigger: { trigger: sign, start: "top 85%", once: true } });
            tl.from(sign, { rotateX: -90, transformOrigin: "50% 0%", duration: 0.6, ease: "steps(6)" });
            if (title) {
              const split = SplitText.create(title, { type: "chars", aria: "auto" });
              tl.from(split.chars, { autoAlpha: 0, y: 4, duration: 0.01, stagger: 0.045, ease: "steps(1)" }, "-=0.2");
            }
            tl.fromTo(sign, { rotate: 0 }, { rotate: 1.5, duration: 0.15, yoyo: true, repeat: 3, ease: "steps(2)" });
          });
        });

        // --- Projects: CRT power-on (line → expand → flicker)
        safe("crt", () => {
          gsap.utils.toArray<HTMLElement>("[data-crt]").forEach((screen) => {
            gsap
              .timeline({ scrollTrigger: { trigger: screen, start: "top 80%", once: true } })
              .fromTo(
                screen,
                { scaleY: 0.01, scaleX: 0, filter: "brightness(3)" },
                { scaleX: 1, duration: 0.25, ease: "steps(5)" },
              )
              .to(screen, { scaleY: 1, duration: 0.35, ease: "expo.out" })
              .to(screen, { filter: "brightness(1)", duration: 0.4, ease: "steps(4)" })
              .fromTo(
                screen,
                { opacity: 0.6 },
                { opacity: 1, duration: 0.08, repeat: 3, yoyo: true, ease: "steps(1)" },
              );
          });
        });

        // --- Skills: items drop onto shelves with a stepped bounce
        safe("shelves", () => {
          // A plain trigger that plays the drop on first entry. (A scroll-linked `gsap.from`
          // with `once: true` threw inside ScrollTrigger's refresh and the shelves never animated.)
          gsap.utils.toArray<HTMLElement>(".shop__shelf").forEach((shelf) => {
            const items = shelf.querySelectorAll<HTMLElement>("[data-drop]");
            if (!items.length) return;
            let played = false;
            const drop = () => {
              if (played) return;
              played = true;
              gsap.fromTo(
                items,
                { y: -24, autoAlpha: 0 },
                { y: 0, autoAlpha: 1, duration: 0.5, ease: "bounce.out", stagger: 0.05 },
              );
            };
            const shelfTop = shelf.getBoundingClientRect().top;
            if (shelfTop < window.innerHeight * 0.85) return; // already on screen: leave visible
            gsap.set(items, { autoAlpha: 0 });
            try {
              ScrollTrigger.create({ trigger: shelf, start: "top 85%", onEnter: drop });
            } catch (err) {
              gsap.set(items, { clearProps: "opacity,visibility" }); // never leave items hidden
              throw err;
            }
          });
        });

        // --- Noren dividers sway once when they enter
        safe("noren", () => {
          // same plain-trigger pattern as the shelves (scroll-linked `from` + `once` threw)
          gsap.utils.toArray<HTMLElement>("[data-noren]").forEach((n) => {
            if (n.getBoundingClientRect().top < window.innerHeight * 0.9) return; // already in view
            let played = false;
            ScrollTrigger.create({
              trigger: n,
              start: "top 90%",
              onEnter: () => {
                if (played) return;
                played = true;
                gsap.fromTo(n, { skewX: 6 }, { skewX: 0, duration: 1.2, ease: "elastic.out(1, 0.3)" });
              },
            });
          });
        });
      });

      // --- Theme change: lights turn on one by one
      const onTheme = (e: Event) => {
        const t = (e as CustomEvent<string>).detail;
        const lights = gsap.utils.toArray<HTMLElement>("[data-light]");
        if (t === "day") return;
        gsap.fromTo(
          lights,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.2,
            ease: "steps(2)",
            stagger: { each: 0.09, from: "random" },
            delay: 0.5,
            clearProps: "opacity",
          },
        );
      };
      window.addEventListener("nisha:theme", onTheme);

      ScrollTrigger.refresh();
      const onResize = () => ScrollTrigger.refresh();
      window.addEventListener("resize", onResize);

      cleanup = () => {
        window.removeEventListener("nisha:theme", onTheme);
        window.removeEventListener("resize", onResize);
        ctx.revert();
        gsap.ticker.remove(raf);
        lenis.destroy();
        document.documentElement.classList.remove("motion-ready");
      };
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return null;
}
