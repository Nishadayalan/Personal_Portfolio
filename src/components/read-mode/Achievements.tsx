import { achievements } from "@/content/profile";
import { Section } from "./Section";
import { SceneBanner } from "./SceneBanner";

export function Achievements() {
  return (
    <Section
      id="achievements"
      index={5}
      en="Achievements"
      jp="実績"
      kicker="Shrine ema board · wooden wish plaques, each one earned"
      banner={
        <SceneBanner
          height={150}
          variant="shrine"
          petals={8}
          props={[
            { key: "torii-gate", left: "calc(18% - 68px * var(--s))", lift: 4 },
            { key: "ema", left: "calc(72% - 80px * var(--s))" },
          ]}
          avatar={{ left: "calc(72% - 120px * var(--s))", anim: "wave" }}
        />
      }
    >
      <ul className="ema">
        {achievements.map((a, i) => (
          <li key={a.id} className="ema__plaque" style={{ ["--i" as string]: i }}>
            <span className="ema__string" aria-hidden="true" />
            <article className="ema__wood">
              <p className="ema__front t-pixel-16">{a.plaque}</p>
              <h3 className="ema__title">{a.title}</h3>
              <p className="ema__detail">{a.detail}</p>
            </article>
          </li>
        ))}
      </ul>
    </Section>
  );
}
