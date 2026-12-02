"use client";
/**
 * Opens the right dialogue / modal for an interactable. All content comes from
 * src/content/profile.ts and reuses the Read-mode components, so both modes
 * always show the same thing.
 */
import { about, achievements, journey, profile, projects } from "@/content/profile";
import { Cabinet } from "@/components/read-mode/Projects";
import { SkillShop } from "@/components/read-mode/SkillShop";
import { ContactForm } from "@/components/read-mode/ContactForm";
import { Departures } from "@/components/read-mode/Departures";
import type { Interactable } from "../zones/town";
import { ExploreModal } from "./ExploreModal";
import { GameDialogue } from "./GameDialogue";

const STATION_PAGES = [
  `Welcome to ${profile.nameKatakana} station! I'm ${profile.name}, a full-stack developer: Java, Spring Boot, React and PostgreSQL.`,
  "Walk east along the street. The Ramen-ya has my story, the arcade cabinets are my projects, and the tech shop stocks my skills.",
  "Past the great torii, each gate on the shrine path is a milestone, and the ema board holds my achievements.",
  "The post box by the station sends me a letter, and the departures board has my links. In a hurry? Press R for the classic page.",
];

export function PlaceView({ it, onClose }: { it: Interactable; onClose: () => void }) {
  switch (it.kind) {
    case "station":
      return <GameDialogue speaker={profile.name} pages={STATION_PAGES} onClose={onClose} />;

    case "about":
      return <GameDialogue speaker={`${profile.name} · Ramen-ya`} pages={about.dialogue} onClose={onClose} />;

    case "gate": {
      const j = journey.find((s) => s.id === it.ref);
      if (!j) return null;
      const where = [j.org, j.place].filter(Boolean).join(", ");
      const head = `${j.title}${where ? `, ${where}` : ""}${j.date ? ` (${j.date})` : ""}.`;
      return <GameDialogue speaker="Torii gate · 経歴" pages={[head, j.summary]} onClose={onClose} />;
    }

    case "project": {
      const i = projects.findIndex((p) => p.id === it.ref);
      if (i < 0) return null;
      return (
        <ExploreModal title={`Arcade cabinet ${i + 1}P`} titleJp="プロジェクト" onClose={onClose} crt>
          <div className="xmodal__cab">
            <Cabinet p={projects[i]} i={i} />
          </div>
        </ExploreModal>
      );
    }

    case "skills":
      return (
        <ExploreModal title="Tech shop · Skills" titleJp="スキル" onClose={onClose} wide>
          <SkillShop />
        </ExploreModal>
      );

    case "ema":
      return (
        <ExploreModal title="Ema board · Achievements" titleJp="実績" onClose={onClose} wide>
          <ul className="ema">
            {achievements.map((a, n) => (
              <li key={a.id} className="ema__plaque" style={{ ["--i" as string]: n }}>
                <span className="ema__string" aria-hidden="true" />
                <article className="ema__wood">
                  <p className="ema__front t-pixel-16">{a.plaque}</p>
                  <h3 className="ema__title">{a.title}</h3>
                  <p className="ema__detail">{a.detail}</p>
                </article>
              </li>
            ))}
          </ul>
        </ExploreModal>
      );

    case "letter":
      return (
        <ExploreModal title="Post box · Write a letter" titleJp="連絡" onClose={onClose}>
          <ContactForm />
        </ExploreModal>
      );

    case "departures":
      return (
        <ExploreModal title="Departures board" titleJp="発車案内" onClose={onClose}>
          <Departures />
        </ExploreModal>
      );
  }
}
