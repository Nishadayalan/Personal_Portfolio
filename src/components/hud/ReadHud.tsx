"use client";
/**
 * Read-mode HUD: a sticky "train line" route map (section nav), the time-of-day
 * toggle and the always-visible resume button. The active stop follows scroll.
 */
import { useEffect, useState } from "react";
import { useAppStore, hydrateStoreFromDom } from "@/store/useAppStore";
import { PixelIcon } from "@/components/ui-kit/PixelIcon";
import { profile, type ThemeName } from "@/content/profile";

export const STOPS = [
  { id: "about", en: "About", jp: "自己紹介" },
  { id: "projects", en: "Projects", jp: "プロジェクト" },
  { id: "skills", en: "Skills", jp: "スキル" },
  { id: "journey", en: "Journey", jp: "経歴" },
  { id: "achievements", en: "Achievements", jp: "実績" },
  { id: "contact", en: "Contact", jp: "連絡" },
] as const;

const THEME_BTNS: { t: ThemeName; icon: "sun" | "sunset" | "moon"; label: string }[] = [
  { t: "day", icon: "sun", label: "Day" },
  { t: "evening", icon: "sunset", label: "Evening" },
  { t: "night", icon: "moon", label: "Night" },
];

export function ReadHud() {
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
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
        <span className="t-pixel-16">NISHA.EXE</span>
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
        <div role="radiogroup" aria-label="Time of day" className="hud__theme">
          {THEME_BTNS.map((b) => (
            <button
              key={b.t}
              type="button"
              role="radio"
              aria-checked={theme === b.t}
              className="hud__theme-btn"
              onClick={() => setTheme(b.t)}
              title={b.label}
            >
              <PixelIcon name={b.icon} size={24} />
              <span className="sr-only">{b.label}</span>
            </button>
          ))}
        </div>
        {resume ? (
          <a className="px-btn px-btn--sm" href={resume} download>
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
