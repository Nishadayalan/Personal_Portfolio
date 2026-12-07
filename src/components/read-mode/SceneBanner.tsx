import type { CSSProperties, ReactNode } from "react";
import { PROPS, type PropKey } from "@/assets/manifest";

export interface ScenePropPlacement {
  key: PropKey;
  /** CSS left position, e.g. "8%" or "calc(50% - 80px)" */
  left: string;
  /** extra bottom offset in art pixels (negative sinks it) */
  lift?: number;
  /** parallax factor for scroll drift (0 = fixed) */
  depth?: number;
  className?: string;
}

interface Props {
  /** internal height in art pixels (scaled by --s) */
  height?: number;
  ground?: "street" | "platform";
  /** art set: town street (default) or shrine lake */
  variant?: "street" | "shrine";
  props?: ScenePropPlacement[];
  avatar?: { left: string; anim?: "idle" | "wave" };
  petals?: number;
  celestial?: boolean;
  steam?: { left: string; bottom: number }[];
  lights?: { left: string; bottom: number; r?: number }[];
  className?: string;
  children?: ReactNode;
  label?: string;
}

/**
 * A layered pixel scene: sky → far → mid → ground → props → avatar → particles.
 * Purely decorative (aria-hidden); content lives in the section below it.
 * Layers carry data-depth for the scroll-parallax set up in ReadMotion.
 */
export function SceneBanner({
  height = 160,
  ground = "street",
  variant = "street",
  props = [],
  avatar,
  petals = 0,
  celestial = true,
  steam = [],
  lights = [],
  className = "",
  children,
}: Props) {
  const groundH = ground === "platform" ? 40 : 28;
  const style = { "--h": height, "--ground": groundH } as CSSProperties;
  return (
    <div className={`scene scene--${variant} ${className}`} style={style} data-scene>
      <div aria-hidden="true">
        <div className="scene__layer scene__sky" />
        {celestial ? <div className="scene__celestial" data-depth="0.05" /> : null}
        <div className="scene__layer scene__clouds" />
        <div className="scene__layer scene__far" data-depth="0.15" />
        <div className="scene__layer scene__mid" data-depth="0.35" />
        <div className={`scene__layer ${ground === "platform" ? "scene__platform" : "scene__ground"}`} />
        {props.map((p) => {
          const size = PROPS[p.key];
          return (
            <div
              key={p.key + p.left}
              className={`prop ${p.className ?? ""}`}
              data-prop={p.key}
              data-depth={p.depth ?? 0}
              style={
                {
                  left: p.left,
                  "--w": size.w,
                  "--ph": size.h,
                  "--art": `var(--art-${p.key})`,
                  ...(p.lift ? { marginBottom: `calc(${p.lift}px * var(--s))` } : {}),
                } as CSSProperties
              }
            />
          );
        })}
        {lights.map((l, i) => (
          <span
            key={`l${i}`}
            className="lamp-glow"
            data-light
            style={{ left: l.left, bottom: `calc(${l.bottom}px * var(--s))`, "--r": l.r ?? 24 } as CSSProperties}
          />
        ))}
        {steam.flatMap((s, i) =>
          [0, 1, 2].map((k) => (
            <span
              key={`s${i}-${k}`}
              className="steam"
              style={{
                left: `calc(${s.left} + ${k * 3}px * var(--s))`,
                bottom: `calc(${s.bottom}px * var(--s))`,
                animationDelay: `${k * 0.8}s`,
              }}
            />
          )),
        )}
        {avatar ? (
          <div
            className={`sprite sprite--${avatar.anim ?? "idle"}`}
            data-avatar
            style={{ left: avatar.left, bottom: `calc(${ground === "platform" ? 27 : groundH - 4}px * var(--s))` }}
          >
            <span className="pet" />
          </div>
        ) : null}
        {Array.from({ length: petals }, (_, i) => (
          <span
            key={`p${i}`}
            className="petal"
            style={
              {
                left: `${(i * 37 + 11) % 100}%`,
                "--d": `${-((i * 1.7) % 9)}s`,
                "--t": `${7 + (i % 4) * 1.5}s`,
                "--fall": height + 20,
              } as CSSProperties
            }
          />
        ))}
      </div>
      {children}
    </div>
  );
}
