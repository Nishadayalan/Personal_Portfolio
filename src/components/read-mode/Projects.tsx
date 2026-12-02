import Image from "next/image";
import type { CSSProperties } from "react";
import { projects, skills, type Project } from "@/content/profile";
import { iconSrc } from "@/assets/manifest";
import { Section } from "./Section";
import { SceneBanner } from "./SceneBanner";
import { PixelIcon } from "@/components/ui-kit/PixelIcon";

const iconFor = (tech: string) => {
  const t = tech.toLowerCase();
  return skills.find((s) => s.name.toLowerCase() === t || s.name.toLowerCase().startsWith(t))?.iconKey;
};

function LinkButton({ href, label, primary }: { href: string | null; label: string; primary?: boolean }) {
  if (!href)
    return (
      <span className="px-btn px-btn--sm" aria-disabled="true">
        {label} · link coming soon
      </span>
    );
  return (
    <a
      className={`px-btn px-btn--sm ${primary ? "" : "px-btn--ghost"}`}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      <PixelIcon name="link" size={16} />
      {label}
      <span className="sr-only"> for this project (opens in a new tab)</span>
    </a>
  );
}

export function Cabinet({ p, i }: { p: Project; i: number }) {
  return (
    <article
      className="cab"
      style={{ "--cab": `var(--cab-${p.cabinetColor})` } as CSSProperties}
      aria-labelledby={`proj-${p.id}`}
      data-cab
    >
      <header className="cab__marquee">
        <span className="cab__player" aria-hidden="true">
          {i + 1}P
        </span>
        <h3 id={`proj-${p.id}`} className="cab__name">
          {p.name}
        </h3>
      </header>
      <div className="cab__bezel">
        <div className="cab__screen" data-crt>
          <div className="cab__screen-inner">
            <div className="cab__badges">
              {p.badges.map((b) => (
                <span key={b} className={`px-badge ${b === "LIVE" ? "px-badge--live" : ""}`}>
                  {b}
                </span>
              ))}
            </div>
            {p.fullName && p.fullName !== p.name ? <p className="cab__full">{p.fullName}</p> : null}
            <p className="cab__tagline">{p.tagline}</p>
            <p className="cab__desc">{p.description}</p>
            <ul className="cab__hl">
              {p.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="cab__panel">
        <ul className="cab__stack" aria-label={`${p.name} tech stack`}>
          {p.stack.map((t) => {
            const icon = iconFor(t);
            return (
              <li key={t} className="px-chip">
                {icon ? (
                  <Image src={iconSrc(icon)} alt="" width={16} height={16} unoptimized className="pixel" />
                ) : null}
                {t}
              </li>
            );
          })}
        </ul>
        <div className="cab__actions">
          {p.badges.includes("LIVE") ? <LinkButton href={p.demoUrl} label="Live demo" primary /> : null}
          <LinkButton href={p.repoUrl} label="GitHub" />
        </div>
      </div>
    </article>
  );
}

export function Projects() {
  return (
    <Section
      id="projects"
      index={2}
      en="Projects"
      jp="プロジェクト"
      kicker="Arcade “GAMES” · four cabinets, insert coin"
      banner={
        <SceneBanner
          height={170}
          props={[{ key: "arcade", left: "calc(55% - 84px * var(--s))" }]}
          avatar={{ left: "calc(55% - 120px * var(--s))" }}
          lights={[
            { left: "calc(55%)", bottom: 140, r: 60 },
            { left: "calc(55% - 50px * var(--s))", bottom: 60, r: 22 },
            { left: "calc(55% + 52px * var(--s))", bottom: 60, r: 22 },
          ]}
        />
      }
    >
      <div className="cabs">
        {projects.map((p, i) => (
          <Cabinet key={p.id} p={p} i={i} />
        ))}
      </div>
    </Section>
  );
}
