"use client";
/**
 * RPG dialogue box (Explore mode): 9-slice-style pixel frame, portrait on the left,
 * typewriter text, ▼ continue indicator. E / Enter / Space advances (first press
 * completes the line), Esc closes, "Skip" closes. Each page is announced once.
 */
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/store/useAppStore";
import { audio } from "@/audio";

export function GameDialogue({ speaker, pages, onClose }: { speaker: string; pages: string[]; onClose: () => void }) {
  const [page, setPage] = useState(0);
  const [reduced] = useState(prefersReducedMotion);
  const [shown, setShown] = useState(() => (reduced ? Number.MAX_SAFE_INTEGER : 0));
  const boxRef = useRef<HTMLDivElement>(null);
  const text = pages[page];
  const done = shown >= text.length;

  useEffect(() => {
    if (done) return;
    const ch = text[shown - 1];
    const id = window.setTimeout(
      () => {
        if (text[shown] && text[shown] !== " ") audio.sfx("blip", 0.92 + (shown % 5) * 0.04);
        setShown((n) => n + 1);
      },
      ch && ".,!?".includes(ch) ? 150 : 22,
    );
    return () => window.clearTimeout(id);
  }, [shown, done, text]);

  const advance = useCallback(() => {
    if (!done) return setShown(text.length);
    if (page < pages.length - 1) {
      setPage((p) => p + 1);
      setShown(reduced ? Number.MAX_SAFE_INTEGER : 0);
    } else onClose();
  }, [done, page, pages.length, text.length, onClose, reduced]);

  useEffect(() => {
    boxRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === "KeyE" || e.code === "Enter" || e.code === "Space") {
        // let real buttons handle their own Enter / Space
        if ((e.target as HTMLElement).tagName === "BUTTON" && e.code !== "KeyE") return;
        e.preventDefault();
        advance();
      } else if (e.code === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [advance, onClose]);

  const visible = text.slice(0, Math.min(shown, text.length));
  return (
    <div className="xdialog" role="dialog" aria-modal="true" aria-label={`${speaker} says`}>
      <div className="xdialog__box px-frame" ref={boxRef} tabIndex={-1} onClick={advance}>
        <div className="xdialog__portrait" aria-hidden="true">
          <Image src="/assets/sprites/portrait.png" alt="" width={64} height={64} unoptimized className="pixel" />
        </div>
        <div className="xdialog__main">
          <p className="xdialog__speaker t-pixel-16">{speaker}</p>
          <p className="sr-only" aria-live="polite">
            {text}
          </p>
          <p className="xdialog__text" aria-hidden="true">
            {visible}
            <span className="dialogue__ghost">{text.slice(visible.length)}</span>
          </p>
          <div className="xdialog__controls">
            <span className="dialogue__count" aria-hidden="true">
              {page + 1}/{pages.length}
            </span>
            <button
              type="button"
              className="px-btn px-btn--ghost px-btn--sm"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
            >
              Skip
            </button>
            <button
              type="button"
              className="px-btn px-btn--sm"
              onClick={(e) => {
                e.stopPropagation();
                advance();
              }}
            >
              {done ? (page < pages.length - 1 ? "Next" : "Close") : "…"}
              <span className={`dialogue__caret ${done ? "is-on" : ""}`} aria-hidden="true">
                ▼
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
