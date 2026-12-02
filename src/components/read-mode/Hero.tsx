import { profile, about } from "@/content/profile";
import { SceneBanner } from "./SceneBanner";
import { PixelIcon } from "@/components/ui-kit/PixelIcon";

/** Title: station platform. Train pulls in → avatar steps out → train leaves (ReadMotion). */
export function Hero() {
  const intro = about.summary.split(". ").slice(0, 1).join(". ") + ".";
  return (
    <div id="top" className="hero">
      <SceneBanner
        height={270}
        ground="platform"
        petals={10}
        className="hero__scene"
        props={[
          { key: "station", left: "calc(50% - 160px * var(--s))" },
          { key: "train", left: "calc(50% - 160px * var(--s))", lift: -26, className: "prop--train" },
        ]}
        avatar={{ left: "calc(50% + 34px * var(--s))", anim: "wave" }}
        lights={[
          { left: "calc(50% - 116px * var(--s))", bottom: 110, r: 30 },
          { left: "calc(50% + 4px * var(--s))", bottom: 110, r: 30 },
          { left: "calc(50% + 124px * var(--s))", bottom: 110, r: 30 },
        ]}
      />

      <div className="hero__overlay">
        <div className="ekimei" data-ekimei>
          <span className="ekimei__hanger" aria-hidden="true" />
          <p className="ekimei__kana jp" lang="ja">
            {profile.nameKatakana}
          </p>
          <h1 className="ekimei__name">{profile.name}</h1>
          <p className="ekimei__role">{profile.tagline}</p>
          <div className="ekimei__bar">
            <a href="#contact" className="ekimei__stop">
              <span aria-hidden="true">◀</span> Contact
            </a>
            <span className="ekimei__code" aria-hidden="true">
              ND 01
            </span>
            <a href="#about" className="ekimei__stop">
              About <span aria-hidden="true">▶</span>
            </a>
          </div>
        </div>

        <div className="hero__cta">
          <a href="#about" className="px-btn" data-press-start data-explore-launch>
            <PixelIcon name="arrow" size={16} />
            Press start
          </a>
          <a href="#projects" className="px-btn px-btn--ghost">
            See projects
          </a>
        </div>
        <p className="hero__intro px-panel">{intro}</p>
      </div>
    </div>
  );
}
