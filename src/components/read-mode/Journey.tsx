import { journey } from "@/content/profile";
import { Section } from "./Section";
import { SceneBanner } from "./SceneBanner";

const KIND: Record<string, string> = {
  education: "Education",
  experience: "Experience",
  project: "Project",
  milestone: "Milestone",
};

export function Journey() {
  return (
    <Section
      id="journey"
      index={4}
      en="Journey"
      jp="経歴"
      kicker="Shrine path · every torii is a milestone; they light up as you climb"
      banner={
        <SceneBanner
          height={170}
          variant="shrine"
          props={[{ key: "torii-gate", left: "calc(30% - 68px * var(--s))", lift: 4 }]}
          avatar={{ left: "calc(30% + 84px * var(--s))" }}
          petals={8}
        />
      }
    >
      {/* Climb order: oldest at the bottom of the stairs → read top-down newest last */}
      <ol className="stairs">
        {journey.map((j, i) => (
          <li key={j.id} className={`stairs__step stairs__step--${i % 2 ? "r" : "l"}`} data-gate>
            <div className="gate" aria-hidden="true">
              <span className="gate__kasagi" />
              <span className="gate__nuki" />
              <span className="gate__post gate__post--l" />
              <span className="gate__post gate__post--r" />
              <span className="gate__lamp" />
            </div>
            <div className="stairs__card px-panel">
              <p className="stairs__meta">
                <span className="stairs__kind">{KIND[j.kind]}</span>
                {j.date ? <time className="stairs__date">{j.date}</time> : null}
              </p>
              <h3 className="stairs__title">{j.title}</h3>
              {j.org ? (
                <p className="stairs__org">
                  {j.org}
                  {j.place ? ` · ${j.place}` : ""}
                </p>
              ) : null}
              <p className="stairs__sum">{j.summary}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
