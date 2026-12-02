import { Section } from "./Section";
import { SceneBanner } from "./SceneBanner";
import { SkillShop } from "./SkillShop";

export function Skills() {
  return (
    <Section
      id="skills"
      index={3}
      en="Skills"
      jp="スキル"
      kicker="Tech shop · browse the shelves, pick up an item"
      banner={
        <SceneBanner
          height={170}
          props={[{ key: "techshop", left: "calc(70% - 72px * var(--s))" }]}
          avatar={{ left: "calc(70% - 110px * var(--s))" }}
          lights={[{ left: "calc(70% - 66px * var(--s))", bottom: 100, r: 26 }]}
        />
      }
    >
      <SkillShop />
    </Section>
  );
}
