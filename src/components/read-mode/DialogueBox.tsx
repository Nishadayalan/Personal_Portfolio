"use client";
/**
 * RPG dialogue box: portrait on the left, typewriter text, ▼ continue indicator.
 * - Starts typing when scrolled into view; click / Enter / Space advances; "Skip" shows all.
 * - Every page is in the DOM (the full text is also printed below as a summary).
 * - Reduced motion: no typewriter, pages switch instantly.
 */
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/store/useAppStore";
import { audio } from "@/audio";

export function DialogueBox({ pages, speaker }: { pages: string[]; speaker: string }) {
  const [page, setPage] = useState(0);
  const [shown, setShown] = useState(-1); // chars visible; -1 = not started
  const [all, setAll] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  const text = pages[page];
  const done = all || shown >= text.length;

  // start when visible
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          setShown(prefersReducedMotion() ? Number.MAX_SAFE_INTEGER : 0);
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // typewriter tick (~45 chars/s, small pause after punctuation)
  useEffect(() => {
    if (shown < 0 || done) return;
    const ch = text[shown - 1];
    const delay = ch && ".,!?".includes(ch) ? 160 : 22;
    const id = window.setTimeout(() => {
      if (text[shown] && text[shown] !== " ") audio.sfx("blip", 0.92 + (shown % 5) * 0.04);
      setShown((n) => n + 1);
    }, delay);
    return () => window.clearTimeout(id);
  }, [shown, done, text]);

  const advance = useCallback(() => {
    if (!done) {
      setShown(text.length);
      return;
    }
    if (page < pages.length - 1) {
      setPage((p) => p + 1);
      setShown(prefersReducedMotion() ? Number.MAX_SAFE_INTEGER : 0);
    } else {
      setPage(0);
      setShown(prefersReducedMotion() ? Number.MAX_SAFE_INTEGER : 0);
    }
  }, [done, page, pages.length, text.length]);

  const visible = shown < 0 ? "" : text.slice(0, Math.min(shown, text.length));

  return (
    <div className="dialogue px-frame" ref={rootRef}>
      <div className="dialogue__portrait" aria-hidden="true">
        <Image src="/assets/sprites/portrait.png" alt="" width={64} height={64} unoptimized className="pixel" />
      </div>
      <div className="dialogue__main">
        <p className="dialogue__speaker t-pixel-16">{speaker}</p>
        {/* Live region announces the full page once (not per character). */}
        <p className="sr-only" aria-live="polite">
          {all ? "" : text}
        </p>
        {all ? (
          <div className="dialogue__all">
            {pages.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        ) : (
          <p className="dialogue__text" aria-hidden="true">
            {visible}
            <span className="dialogue__ghost">{text.slice(visible.length)}</span>
          </p>
        )}
        <div className="dialogue__controls">
          <span className="dialogue__count" aria-hidden="true">
            {all ? `${pages.length}/${pages.length}` : `${page + 1}/${pages.length}`}
          </span>
          {!all ? (
            <>
              <button type="button" className="px-btn px-btn--ghost px-btn--sm" onClick={() => setAll(true)}>
                Skip
              </button>
              <button type="button" className="px-btn px-btn--sm dialogue__next" onClick={advance}>
                {done ? (page < pages.length - 1 ? "Next" : "Again") : "…"}
                <span className={`dialogue__caret ${done ? "is-on" : ""}`} aria-hidden="true">
                  ▼
                </span>
              </button>
            </>
          ) : (
            <button
              type="button"
              className="px-btn px-btn--ghost px-btn--sm"
              onClick={() => {
                setAll(false);
                setPage(0);
                setShown(0);
              }}
            >
              Replay
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
