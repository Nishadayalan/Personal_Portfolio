import { Section } from "./Section";
import { SceneBanner } from "./SceneBanner";
import { ContactForm } from "./ContactForm";
import { Departures } from "./Departures";

export function Contact() {
  return (
    <Section
      id="contact"
      index={6}
      en="Contact"
      jp="連絡"
      kicker="Post box & departures board · write me a letter"
      banner={
        <SceneBanner
          height={150}
          props={[
            { key: "postbox", left: "calc(40% - 14px * var(--s))" },
            { key: "ramenya", left: "calc(40% + 60px * var(--s))" },
          ]}
          avatar={{ left: "calc(40% - 56px * var(--s))", anim: "wave" }}
          lights={[{ left: "calc(40% + 68px * var(--s))", bottom: 60, r: 18 }]}
        />
      }
    >
      <div className="contact">
        <ContactForm />
        <Departures />
      </div>
    </Section>
  );
}
