import { Section } from "./Section";
import { SceneBanner } from "./SceneBanner";
import { EmaPlaques } from "./EmaPlaques";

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
      <EmaPlaques />
    </Section>
  );
}
