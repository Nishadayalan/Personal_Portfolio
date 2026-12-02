import type { ReactNode } from "react";

/**
 * Section shell: full-bleed scene banner on top, then a two-column body with a
 * vertical Japanese label rail and a sticky hanging sign (flips on enter).
 */
export function Section({
  id,
  index,
  en,
  jp,
  kicker,
  banner,
  children,
}: {
  id: string;
  index: number;
  en: string;
  jp: string;
  kicker: string;
  banner?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="sec" aria-labelledby={`${id}-title`} data-section={id}>
      {banner}
      <div className="sec__body">
        <div className="sec__rail" aria-hidden="true">
          <span className="sec__index">{String(index).padStart(2, "0")}</span>
          <span className="jp jp-vertical sec__jp">{jp}</span>
        </div>
        <div className="sec__content">
          <div className="sec__sign-wrap">
            <div className="sec__sign" data-sign>
              <span className="sec__sign-string" aria-hidden="true" />
              <h2 id={`${id}-title`} className="sec__title" data-split>
                {en}
              </h2>
              <span className="jp sec__sign-jp" lang="ja">
                {jp}
              </span>
            </div>
            <p className="sec__kicker">{kicker}</p>
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}

export function Noren() {
  return <div className="noren" aria-hidden="true" data-noren />;
}
