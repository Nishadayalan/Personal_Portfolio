"use client";
/**
 * The ema (wooden wish plaque) board. Clicking / tapping a plaque knocks it:
 * a wooden "clack" (when sound is on) and a bigger swing on its string.
 * Shared by the Read-mode Achievements section and the Explore-mode ema board.
 * The plaques' text is plain content; the knock is a decorative extra.
 */
import { useRef } from "react";
import { achievements } from "@/content/profile";
import { audio } from "@/audio";

export function EmaPlaques() {
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  const knock = (i: number) => {
    audio.sfx("clack", 0.94 + i * 0.05); // each plaque knocks at a slightly different pitch
    const el = refs.current[i];
    if (!el) return;
    // restart the knock animation even if it is already playing
    el.classList.remove("is-knocked");
    void el.offsetWidth;
    el.classList.add("is-knocked");
  };

  return (
    <ul className="ema">
      {achievements.map((a, i) => (
        <li
          key={a.id}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className="ema__plaque"
          style={{ ["--i" as string]: i }}
          onClick={() => knock(i)}
          onAnimationEnd={(e) => e.animationName === "ema-knock" && e.currentTarget.classList.remove("is-knocked")}
        >
          <span className="ema__string" aria-hidden="true" />
          <article className="ema__wood">
            <p className="ema__front t-pixel-16">{a.plaque}</p>
            <h3 className="ema__title">{a.title}</h3>
            <p className="ema__detail">{a.detail}</p>
          </article>
        </li>
      ))}
    </ul>
  );
}
