import { about, profile } from "@/content/profile";
import { Section } from "./Section";
import { SceneBanner } from "./SceneBanner";
import { DialogueBox } from "./DialogueBox";

export function About() {
  return (
    <Section
      id="about"
      index={1}
      en="About"
      jp="自己紹介"
      kicker="The Ramen-ya · pull up a stool"
      banner={
        <SceneBanner
          height={170}
          petals={6}
          props={[{ key: "ramenya", left: "6%" }]}
          avatar={{ left: "calc(6% + 156px * var(--s))" }}
          steam={[
            { left: "calc(6% + 32px * var(--s))", bottom: 46 },
            { left: "calc(6% + 80px * var(--s))", bottom: 46 },
            { left: "calc(6% + 104px * var(--s))", bottom: 46 },
          ]}
          lights={[
            { left: "calc(6% + 8px * var(--s))", bottom: 60, r: 18 },
            { left: "calc(6% + 145px * var(--s))", bottom: 60, r: 18 },
            { left: "calc(6% + 76px * var(--s))", bottom: 46, r: 46 },
          ]}
        />
      }
    >
      <DialogueBox pages={about.dialogue} speaker={profile.name} />
      <div className="about__grid">
        <div className="px-panel about__summary">
          <h3 className="t-pixel-16 about__h">The short version</h3>
          <p>{about.summary}</p>
        </div>
        <dl className="about__facts px-panel px-panel--alt">
          <div>
            <dt>Based in</dt>
            <dd>{profile.location}</dd>
          </div>
          <div>
            <dt>Studying</dt>
            <dd>B.Tech, AI &amp; Data Science · Saveetha Engineering College · 2023 – 2027</dd>
          </div>
          <div>
            <dt>Looking for</dt>
            <dd>Software developer roles · full-stack development</dd>
          </div>
          <div>
            <dt>Also in the bag</dt>
            <dd>{about.softSkills.join(" · ")}</dd>
          </div>
        </dl>
      </div>
    </Section>
  );
}
