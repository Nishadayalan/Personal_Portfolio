import { ReadHud } from "@/components/hud/ReadHud";
import { Hero } from "@/components/read-mode/Hero";
import { About } from "@/components/read-mode/About";
import { Projects } from "@/components/read-mode/Projects";
import { Skills } from "@/components/read-mode/Skills";
import { Journey } from "@/components/read-mode/Journey";
import { Achievements } from "@/components/read-mode/Achievements";
import { Contact } from "@/components/read-mode/Contact";
import { Noren } from "@/components/read-mode/Section";
import { ReadMotion } from "@/components/read-mode/ReadMotion";
import { ExploreLauncher } from "@/components/ExploreLauncher";
import { AudioBoot } from "@/components/AudioBoot";
import { profile } from "@/content/profile";

/**
 * Read mode: the fast, accessible, server-rendered portfolio.
 * (Explore mode mounts on top of this page from Phase 2; this content always stays in the DOM.)
 */
export default function Page() {
  return (
    <>
      <a href="#about" className="skip-link px-btn px-btn--sm">
        Skip to content
      </a>
      <ReadHud />
      <main>
        <Hero />
        <Noren />
        <About />
        <Noren />
        <Projects />
        <Noren />
        <Skills />
        <Noren />
        <Journey />
        <Noren />
        <Achievements />
        <Noren />
        <Contact />
      </main>
      <footer className="foot">
        <p className="t-pixel-16">
          © 2026 {profile.name}{" "}
          <span className="jp" lang="ja">
            · {profile.nameKatakana}
          </span>
        </p>
        <p className="foot__small">
          Hand-built with Next.js, GSAP and a lot of tiny pixels. All art is original; tech logos belong to their
          owners.
        </p>
        <a href="#top" className="px-btn px-btn--ghost px-btn--sm">
          Back to the station
        </a>
      </footer>
      <ReadMotion />
      <ExploreLauncher />
      <AudioBoot />
    </>
  );
}
