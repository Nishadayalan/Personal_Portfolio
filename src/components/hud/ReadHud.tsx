"use client";
/**
 * Read-mode HUD: a sticky "train line" route map (section nav), the time-of-day
 * toggle, the Explore-mode switch and the always-visible resume button. The active stop follows scroll.
 */
import { useEffect, useState } from "react";
import { useAppStore, hydrateStoreFromDom } from "@/store/useAppStore";
import { PixelIcon } from "@/components/ui-kit/PixelIcon";
import { profile, RESUME_FILENAME } from "@/content/profile";
import { ThemeToggle } from "./ThemeToggle";
import { SoundToggle } from "./SoundToggle";

export const STOPS = [
  { id: "about", en: "About", jp: "自己紹介" },
  { id: "projects", en: "Projects", jp: "プロジェクト" },
  { id: "skills", en: "Skills", jp: "スキル" },
  { id: "journey", en: "Journey", jp: "経歴" },
  { id: "achievements", en: "Achievements", jp: "実績" },
  { id: "contact", en: "Contact", jp: "連絡" },
] as const;

export function ReadHud() {
  const setMode = useAppStore((s) => s.setMode);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    hydrateStoreFromDom();
  }, []);

  useEffect(() => {
    const els = STOPS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const resume = profile.links.resume.href;

  return (
    <header className="hud" data-hud>
      <a className="hud__logo" href="#top" aria-label="Back to the station (top of page)">
        <span className="hud__logo-mark" aria-hidden="true" />
        <span className="t-pixel-16">NISHA</span>
      </a>

      <nav className="hud__line" aria-label="Sections">
        <ol>
          {STOPS.map((s, i) => (
            <li key={s.id} data-active={active === s.id || undefined}>
              <a href={`#${s.id}`} aria-current={active === s.id ? "location" : undefined}>
                <span className="hud__dot" aria-hidden="true" />
                <span className="hud__stop">
                  <span className="hud__num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {s.en}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="hud__tools">
        <button
          type="button"
          className="px-btn px-btn--sm px-btn--ghost hud__explore"
          onClick={() => setMode("explore")}
        >
          <PixelIcon name="sparkle" size={16} />
          Explore
        </button>
        <SoundToggle />
        <ThemeToggle />
        {resume ? (
          <a className="px-btn px-btn--sm" href={resume} download={RESUME_FILENAME}>
            <PixelIcon name="download" size={16} />
            Resume
          </a>
        ) : (
          <span className="px-btn px-btn--sm" aria-disabled="true" title="Resume download coming soon">
            <PixelIcon name="download" size={16} />
            Resume <span className="hud__soon">soon</span>
          </span>
        )}
      </div>
    </header>
  );
}
