"use client";
/**
 * Pixel modal shell for Explore mode: role="dialog", focus trap, Esc to close,
 * focus returns to the game afterwards. `crt` plays the CRT power-on
 * (horizontal line → expand → flicker); reduced motion skips it.
 */
import { useEffect, useRef, type ReactNode } from "react";
import { PixelIcon } from "@/components/ui-kit/PixelIcon";

const FOCUSABLE = 'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])';

export function ExploreModal({
  title,
  titleJp,
  onClose,
  crt,
  wide,
  children,
}: {
  title: string;
  titleJp?: string;
  onClose: () => void;
  crt?: boolean;
  wide?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const first = el.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? el).focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => n.offsetParent !== null);
      if (!items.length) return;
      const a = items[0];
      const z = items[items.length - 1];
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        z.focus();
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault();
        a.focus();
      }
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="xmodal" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="xmodal-title"
        tabIndex={-1}
        className={`xmodal__panel px-frame ${crt ? "xmodal__panel--crt" : ""} ${wide ? "xmodal__panel--wide" : ""}`}
      >
        <header className="xmodal__head">
          <h2 id="xmodal-title" className="xmodal__title">
            {title}
            {titleJp ? (
              <span className="jp" lang="ja">
                {" "}
                {titleJp}
              </span>
            ) : null}
          </h2>
          <button type="button" className="px-btn px-btn--sm px-btn--ghost" onClick={onClose}>
            <PixelIcon name="close" size={16} />
            Close <span className="px-key xmodal__esc">Esc</span>
          </button>
        </header>
        <div className="xmodal__body">{children}</div>
      </div>
    </div>
  );
}
