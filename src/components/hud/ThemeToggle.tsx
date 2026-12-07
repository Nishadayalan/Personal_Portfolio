"use client";
/** Time-of-day toggle with pixel icons (shared by the Read-mode and Explore-mode HUDs). */
import { useAppStore } from "@/store/useAppStore";
import { audio } from "@/audio";
import { PixelIcon } from "@/components/ui-kit/PixelIcon";
import type { ThemeName } from "@/content/profile";

const THEME_BTNS: { t: ThemeName; icon: "sun" | "sunset" | "moon"; label: string }[] = [
  { t: "day", icon: "sun", label: "Day" },
  { t: "evening", icon: "sunset", label: "Evening" },
  { t: "night", icon: "moon", label: "Night" },
];

export function ThemeToggle() {
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  return (
    <div role="radiogroup" aria-label="Time of day" className="hud__theme">
      {THEME_BTNS.map((b) => (
        <button
          key={b.t}
          type="button"
          role="radio"
          aria-checked={theme === b.t}
          className="hud__theme-btn"
          onClick={() => {
            audio.sfx("click");
            setTheme(b.t);
          }}
          title={b.label}
        >
          <PixelIcon name={b.icon} size={24} />
          <span className="sr-only">{b.label}</span>
        </button>
      ))}
    </div>
  );
}
