"use client";
/**
 * Explore mode shell (client-only, lazy-loaded). Mounts the Pixi game and the
 * DOM HUD around it. React only handles UI state here; the game loop is imperative.
 */
import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { useAppStore, prefersReducedMotion, type PlaceId } from "@/store/useAppStore";
import { journey, profile, RESUME_FILENAME } from "@/content/profile";
import { ThemeToggle } from "@/components/hud/ThemeToggle";
import { SoundToggle } from "@/components/hud/SoundToggle";
import { audio } from "@/audio";
import { PixelIcon } from "@/components/ui-kit/PixelIcon";
import { Game } from "./engine/Game";
import type { Interactable, InteractKind } from "./zones/town";
import { PlaceView } from "./ui/PlaceView";

const PLACE_OF: Record<InteractKind, PlaceId> = {
  station: "station",
  departures: "postbox",
  letter: "postbox",
  about: "ramenya",
  project: "arcade",
  skills: "techshop",
  gate: "torii",
  ema: "shrine",
};

export default function ExploreMode() {
  const hostRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [progress, setProgress] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // client-only component (ssr: false), so window is available on first render
  const [touch] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const theme = useAppStore((s) => s.theme);
  const setMode = useAppStore((s) => s.setMode);
  const [open, setOpen] = useState<Interactable | null>(null);
  const openRef = useRef<Interactable | null>(null);
  const [prompt, setPrompt] = useState<Interactable | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const openPlace = useCallback((it: Interactable) => {
    openRef.current = it; // read synchronously by the game loop (isPaused)
    setOpen(it);
    audio.sfx("open");
    useAppStore.getState().visit(PLACE_OF[it.kind]);
    useAppStore.getState().setOpenModal(it.id);
  }, []);
  const closePlace = useCallback(() => {
    openRef.current = null;
    setOpen(null);
    audio.sfx("close");
    useAppStore.getState().setOpenModal(null);
    rootRef.current?.focus({ preventScroll: true });
  }, []);

  // mount / unmount the engine
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const game = new Game({
      host,
      theme: useAppStore.getState().theme,
      reducedMotion: prefersReducedMotion(),
      onProgress: (p) => setProgress(p),
      onReadMode: () => useAppStore.getState().setMode("read"),
      onOpen: (it) => openPlace(it),
      onPrompt: (it) => setPrompt(it),
      onGatePassed: (it) => {
        const j = journey.find((s) => s.id === it.ref);
        if (!j) return;
        audio.sfx("bell");
        window.clearTimeout(toastTimer.current);
        setToast(`${j.date ? `${j.date} · ` : ""}${j.title}`);
        toastTimer.current = window.setTimeout(() => setToast(null), 3800);
      },
      isPaused: () => openRef.current !== null,
    });
    gameRef.current = game;
    game
      .init()
      .then(() => setLoaded(true))
      .catch((err: unknown) => {
        console.error("[explore] failed to start", err);
        setError("The town couldn't load on this device.");
      });
    rootRef.current?.focus();
    return () => {
      game.destroy();
      gameRef.current = null;
      window.clearTimeout(toastTimer.current);
      useAppStore.getState().setOpenModal(null);
    };
  }, [openPlace]);

  // theme changes swap the game's textures
  useEffect(() => {
    void gameRef.current?.setTheme(theme);
  }, [theme]);

  return (
    <div
      ref={rootRef}
      className="explore"
      role="application"
      aria-roledescription="game"
      aria-label="Explore mode: Nisha's pixel town"
      tabIndex={-1}
      data-lenis-prevent
    >
      <div className="explore__stage" ref={hostRef} />

      <div className="explore__hud">
        <button type="button" className="px-btn px-btn--sm explore__read" onClick={() => setMode("read")}>
          [ Recruiter? Skip to Read mode ]
        </button>
        <div className="explore__hud-right">
          {profile.links.resume.href ? (
            <a className="px-btn px-btn--sm" href={profile.links.resume.href} download={RESUME_FILENAME}>
              <PixelIcon name="download" size={16} />
              Resume
            </a>
          ) : null}
          <SoundToggle />
          <ThemeToggle />
        </div>
      </div>

      {!touch ? (
        <p className="explore__keys" aria-hidden="true">
          <span className="px-key">W</span>
          <span className="px-key">A</span>
          <span className="px-key">S</span>
          <span className="px-key">D</span> move · <span className="px-key">Shift</span> run ·{" "}
          <span className="px-key">E</span> interact · click to walk · <span className="px-key">R</span> read mode
        </p>
      ) : (
        <TouchControls game={gameRef} canAct={!!prompt} />
      )}

      <p className="sr-only">
        Use W A S D or the arrow keys to walk, Shift to run, E to interact, and R or Escape to return to Read mode.
      </p>
      {/* what's in reach, for screen readers */}
      <p className="sr-only" aria-live="polite">
        {prompt && !open ? `${prompt.label}. Press E to interact.` : ""}
      </p>

      {toast ? (
        <div className="explore__toast" role="status">
          <PixelIcon name="torii" size={24} className="explore__toast-gate" />
          <span>
            <span className="explore__toast-k">Gate lit</span> {toast}
          </span>
        </div>
      ) : null}

      {prompt && !open && touch ? <p className="explore__reach">{prompt.label}</p> : null}

      {open ? <PlaceView it={open} onClose={closePlace} /> : null}

      {!loaded ? (
        <div className="explore__loading" role="status" aria-live="polite">
          {error ? (
            <>
              <p className="t-pixel-24">{error}</p>
              <button type="button" className="px-btn" onClick={() => setMode("read")}>
                Back to Read mode
              </button>
            </>
          ) : (
            <>
              <p className="t-pixel-24">Arriving at the station…</p>
              <div
                className="explore__bar"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress * 100)}
              >
                <span style={{ width: `${Math.round(progress * 100)}%` }} />
              </div>
              <p className="explore__pct">{Math.round(progress * 100)}%</p>
            </>
          )}
        </div>
      ) : null}

      <div className="explore__rotate" aria-live="polite">
        <PixelIcon name="train" size={48} />
        <p className="t-pixel-24">Turn your phone sideways to explore</p>
        <button type="button" className="px-btn" onClick={() => setMode("read")}>
          Read mode instead
        </button>
      </div>
    </div>
  );
}

/** Virtual joystick (bottom-left) + big interact button (bottom-right). */
function TouchControls({ game, canAct }: { game: React.RefObject<Game | null>; canAct: boolean }) {
  const baseRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const active = useRef<number | null>(null);
  const R = 44;

  const update = (e: RPointerEvent) => {
    const b = baseRef.current!.getBoundingClientRect();
    let dx = e.clientX - (b.left + b.width / 2);
    let dy = e.clientY - (b.top + b.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > R) {
      dx = (dx / d) * R;
      dy = (dy / d) * R;
    }
    setKnob({ x: dx, y: dy });
    game.current?.input.setJoystick(dx / R, dy / R);
  };
  const end = () => {
    active.current = null;
    setKnob({ x: 0, y: 0 });
    game.current?.input.setJoystick(0, 0);
  };

  return (
    <>
      <div
        ref={baseRef}
        className="joy"
        aria-hidden="true"
        onPointerDown={(e) => {
          active.current = e.pointerId;
          try {
            e.currentTarget.setPointerCapture(e.pointerId); // keep tracking if the finger leaves the pad
          } catch {
            /* pointer already gone (cancelled); the joystick still works without capture */
          }
          update(e);
        }}
        onPointerMove={(e) => active.current === e.pointerId && update(e)}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <span className="joy__knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
      </div>
      <button
        type="button"
        className={`act-btn ${canAct ? "is-ready" : ""}`}
        onClick={() => game.current?.interact()}
        aria-label="Interact"
      >
        E
      </button>
    </>
  );
}
