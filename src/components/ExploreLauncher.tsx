"use client";
/**
 * Mounts Explore mode on demand. The game bundle (Pixi etc.) is code-split and
 * only downloaded when the visitor starts exploring. While exploring, the Read
 * content stays in the DOM (SEO) but is made inert and non-scrollable.
 *
 * Default: Explore on desktop (fine pointer, roomy landscape window), Read on
 * phones / tablets, with prefers-reduced-motion, or when a section link (#hash)
 * was opened. The visitor's last choice is remembered.
 */
import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { useAppStore } from "@/store/useAppStore";

const ExploreMode = dynamic(() => import("@/game/ExploreMode"), {
  ssr: false,
  loading: () => (
    <div className="explore">
      <div className="explore__loading" role="status">
        <p className="t-pixel-24">Arriving at the station…</p>
        <div className="explore__bar">
          <span style={{ width: "0%" }} />
        </div>
      </div>
    </div>
  ),
});

const READ_REGIONS = "main, .hud, .foot, .skip-link";
const MODE_KEY = "nisha.mode";

function preferredMode(): "explore" | "read" {
  if (window.location.hash) return "read";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "read";
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(MODE_KEY);
  } catch {}
  if (saved === "explore" || saved === "read") return saved;
  const desktop =
    window.matchMedia("(pointer: fine)").matches && window.innerWidth >= 1024 && window.innerHeight >= 600;
  return desktop ? "explore" : "read";
}

export function ExploreLauncher() {
  const mode = useAppStore((s) => s.mode);
  const setMode = useAppStore((s) => s.setMode);
  const prevMode = useRef(mode);
  const decided = useRef(false);

  // first visit decides the starting mode; afterwards every switch is remembered
  useEffect(() => {
    if (!decided.current) {
      decided.current = true;
      if (preferredMode() === "explore") setMode("explore");
      return;
    }
    try {
      localStorage.setItem(MODE_KEY, mode);
    } catch {}
  }, [mode, setMode]);

  // "Press start" (and anything marked data-explore-launch) starts Explore mode
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest("[data-explore-launch]");
      if (!el) return;
      e.preventDefault();
      setMode("explore");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [setMode]);

  // lock the Read page underneath while exploring
  useEffect(() => {
    const exploring = mode === "explore";
    document.documentElement.classList.toggle("is-exploring", exploring);
    document.querySelectorAll<HTMLElement>(READ_REGIONS).forEach((el) => {
      if (exploring) el.setAttribute("inert", "");
      else el.removeAttribute("inert");
    });
    // returning from Explore: put focus back on the Explore button (not on first load)
    if (!exploring && prevMode.current === "explore")
      document.querySelector<HTMLElement>(".hud__explore")?.focus({ preventScroll: true });
    prevMode.current = mode;
  }, [mode]);

  return mode === "explore" ? <ExploreMode /> : null;
}
