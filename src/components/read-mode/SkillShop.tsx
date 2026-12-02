"use client";
/**
 * Tech-shop inventory. Items sit on shelves grouped exactly as in the resume.
 * Hover / focus / tap an item → the item card (RPG description box) shows
 * where it was used. No proficiency bars or numbers, by design.
 */
import Image from "next/image";
import { useMemo, useState } from "react";
import { skills, skillCategories, coreConcepts, projects, type Skill } from "@/content/profile";
import { iconSrc } from "@/assets/manifest";

const projectName = (id: string) => projects.find((p) => p.id === id)?.name ?? id;

function Item({
  s,
  big,
  selected,
  onPick,
}: {
  s: Skill;
  big?: boolean;
  selected: boolean;
  onPick: (s: Skill) => void;
}) {
  return (
    <li className={`shop__item ${big ? "shop__item--big" : ""}`} data-drop>
      <button
        type="button"
        aria-pressed={selected}
        aria-controls="item-card"
        onMouseEnter={() => onPick(s)}
        onFocus={() => onPick(s)}
        onClick={() => onPick(s)}
        className="shop__btn"
      >
        <Image src={iconSrc(s.iconKey)} alt="" width={32} height={32} unoptimized className="pixel shop__icon" />
        <span className="shop__label">{s.name}</span>
      </button>
    </li>
  );
}

export function SkillShop() {
  const featured = useMemo(() => skills.filter((s) => s.featured), []);
  const [pick, setPick] = useState<Skill>(featured[0]);

  return (
    <div className="shop">
      <div className="shop__shelves">
        <section className="shop__shelf shop__shelf--front" aria-labelledby="shelf-front">
          <h3 id="shelf-front" className="shop__tag">
            <span className="jp" lang="ja">
              店長のおすすめ
            </span>{" "}
            Front shelf · core stack
          </h3>
          <ul className="shop__row">
            {featured.map((s) => (
              <Item key={s.name} s={s} big selected={pick.name === s.name} onPick={setPick} />
            ))}
          </ul>
          <div className="shop__plank" aria-hidden="true" />
        </section>

        {skillCategories.map((cat) => (
          <section key={cat} className="shop__shelf" aria-labelledby={`shelf-${cat}`}>
            <h3 id={`shelf-${cat}`} className="shop__tag">
              {cat}
            </h3>
            <ul className="shop__row">
              {skills
                .filter((s) => s.category === cat)
                .map((s) => (
                  <Item key={s.name} s={s} selected={pick.name === s.name} onPick={setPick} />
                ))}
            </ul>
            <div className="shop__plank" aria-hidden="true" />
          </section>
        ))}

        <section className="shop__shelf" aria-labelledby="shelf-manuals">
          <h3 id="shelf-manuals" className="shop__tag">
            Manuals · core concepts
          </h3>
          <ul className="shop__books">
            {coreConcepts.map((c, i) => (
              <li
                key={c}
                className="shop__book"
                style={{ ["--book" as string]: i, ["--bh" as string]: [2, 1, 0, 2, 3, 1][i % 6] }}
                data-drop
              >
                <span>{c}</span>
              </li>
            ))}
          </ul>
          <div className="shop__plank" aria-hidden="true" />
        </section>
      </div>

      <aside id="item-card" className="shop__card px-frame" aria-live="polite" aria-label="Item card">
        <div className="shop__card-head">
          <Image
            src={iconSrc(pick.iconKey)}
            alt=""
            width={32}
            height={32}
            unoptimized
            className="pixel shop__card-icon"
          />
          <div>
            <p className="shop__card-name t-pixel-24">{pick.name}</p>
            <p className="shop__card-cat">{pick.category}</p>
          </div>
        </div>
        {pick.details ? (
          <p className="shop__card-row">
            <span className="shop__card-k">Includes</span> {pick.details.join(", ")}
          </p>
        ) : null}
        <p className="shop__card-k">Used in</p>
        {pick.usedIn.length ? (
          <ul className="shop__card-used">
            {pick.usedIn.map((u) => (
              <li key={u}>
                <a href={projects.some((p) => p.id === u) ? `#proj-${u}` : "#achievements"}>{projectName(u)}</a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="shop__card-none">Listed on my resume; not tied to one of the four projects here.</p>
        )}
      </aside>
    </div>
  );
}
