"use client";
/**
 * Shared UI ↔ game state. The game (Phase 2+) reads/writes this store
 * imperatively via useAppStore.getState() — never from inside React renders.
 */
import { create } from "zustand";
import type { ThemeName } from "@/content/profile";

export type Mode = "read" | "explore";
export type PlaceId = "station" | "ramenya" | "arcade" | "techshop" | "torii" | "shrine" | "postbox";

interface AppState {
  theme: ThemeName;
  /** true when the visitor chose a theme (otherwise follows local time) */
  themeLocked: boolean;
  mode: Mode;
  sound: boolean;
  visited: PlaceId[];
  openModal: string | null;
  setTheme: (t: ThemeName, opts?: { persist?: boolean; animate?: boolean }) => void;
  setMode: (m: Mode) => void;
  setSound: (on: boolean) => void;
  visit: (p: PlaceId) => void;
  setOpenModal: (id: string | null) => void;
}

const THEME_KEY = "nisha.theme";
const SOUND_KEY = "nisha.sound";

export function readDomTheme(): ThemeName {
  if (typeof document === "undefined") return "day";
  const t = document.documentElement.getAttribute("data-theme");
  return t === "evening" || t === "night" ? t : "day";
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export const useAppStore = create<AppState>((set, get) => ({
  theme: "day",
  themeLocked: false,
  mode: "read",
  sound: false,
  visited: [],
  openModal: null,
  setTheme: (t, opts = {}) => {
    const { persist = true, animate = true } = opts;
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, t);
      } catch {}
    }
    const apply = () => {
      document.documentElement.setAttribute("data-theme", t);
      set({ theme: t, themeLocked: persist || get().themeLocked });
    };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (animate && doc.startViewTransition && !prefersReducedMotion()) doc.startViewTransition(apply);
    else apply();
    window.dispatchEvent(new CustomEvent("nisha:theme", { detail: t }));
  },
  setMode: (m) => set({ mode: m }),
  setSound: (on) => {
    try {
      localStorage.setItem(SOUND_KEY, on ? "1" : "0");
    } catch {}
    set({ sound: on });
  },
  visit: (p) => set((s) => (s.visited.includes(p) ? s : { visited: [...s.visited, p] })),
  setOpenModal: (id) => set({ openModal: id }),
}));

/** Sync store with what the boot script decided (call once on mount). */
export function hydrateStoreFromDom() {
  let locked = false;
  let sound = false;
  try {
    locked = !!localStorage.getItem(THEME_KEY);
    sound = localStorage.getItem(SOUND_KEY) === "1";
  } catch {}
  useAppStore.setState({ theme: readDomTheme(), themeLocked: locked, sound });
}
