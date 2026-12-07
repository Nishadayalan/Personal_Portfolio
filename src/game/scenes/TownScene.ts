/**
 * The town scene. Layers (back → front):
 *   sky (0.04) · sun/moon (0.02) · clouds (0.04, in front of the sun/moon) · far (0.2) · mid (0.45)      ← screen-fixed TilingSprites, one set per segment
 *   world: ground strips + y-sorted entities + additive lights + prompts   ← camera (1.0)
 *   foreground foliage (1.25)                                   ← screen-fixed TilingSprite
 * Two art segments (street, shrine) share one world: each segment's background layers are
 * clipped to its slice of the screen, so the seam travels with the world.
 * Built entirely from ZoneDef data.
 */
import { AnimatedSprite, Container, Rectangle, Sprite, Texture, TilingSprite } from "pixi.js";
import type { ThemeName } from "@/content/profile";
import { VIEW_H, VIEW_W } from "../config";
import { propTexture, type LoadedAssets, type PropKey, type ThemeTextures, type ThemedKey } from "../assets";
import type { Interactable, Variant, ZoneDef } from "../zones/town";
import type { Rect } from "../systems/collision";

const PARALLAX = { sky: 0.04, celestial: 0.02, far: 0.2, mid: 0.45, fg: 1.25 };
const LIGHT_ALPHA: Record<ThemeName, number> = { day: 0, evening: 0.55, night: 0.85 };
const LAYER_KEYS: Record<Variant, { far: ThemedKey; mid: ThemedKey; ground: ThemedKey }> = {
  street: { far: "far", mid: "mid", ground: "ground" },
  shrine: { far: "shrineFar", mid: "shrineMid", ground: "shrineGround" },
};
const DIM = 0.45; // brightness of an unlit journey gate

interface SegmentLayers {
  from: number;
  to: number;
  variant: Variant;
  far: TilingSprite;
  mid: TilingSprite;
  ground: TilingSprite;
}

const frames = (tex: Texture, w: number, h: number, n: number) =>
  Array.from({ length: n }, (_, i) => new Texture({ source: tex.source, frame: new Rectangle(i * w, 0, w, h) }));

const grey = (b: number) => {
  const v = Math.round(Math.max(0, Math.min(1, b)) * 255);
  return (v << 16) | (v << 8) | v;
};

export class TownScene {
  readonly root = new Container();
  readonly world = new Container();
  /** y-sorted: buildings, props, avatar, pet */
  readonly entities = new Container({ sortableChildren: true });
  readonly lights = new Container();
  readonly overlay = new Container();
  readonly colliders: Rect[] = [];

  private sky: TilingSprite;
  private celestial: Sprite;
  private clouds: TilingSprite;
  private fg: TilingSprite;
  private segments: SegmentLayers[] = [];
  private seams: Sprite[] = [];
  private propSprites: { key: PropKey; sprite: Sprite; id?: string }[] = [];
  private lightSprites: Sprite[] = [];
  /** journey gates: id → { sprite, current brightness, target } */
  private gates = new Map<string, { sprite: Sprite; b: number; target: number }>();
  private keycap: AnimatedSprite;
  private bubble: AnimatedSprite;
  private promptTarget: Interactable | null = null;
  private t = 0;

  constructor(
    private assets: LoadedAssets,
    tex: ThemeTextures,
    private theme: ThemeName,
    private zone: ZoneDef,
    private reducedMotion: boolean,
  ) {
    const g = zone.groundY;
    this.sky = new TilingSprite({ texture: tex.sky, width: VIEW_W, height: 270 });
    this.celestial = new Sprite(tex.celestial);
    this.celestial.position.set(500, 24);
    // clouds drift with the sky but are drawn over the sun / moon
    this.clouds = new TilingSprite({ texture: tex.clouds, width: VIEW_W, height: 270 });
    this.root.addChild(this.sky, this.celestial, this.clouds);

    for (const seg of zone.segments) {
      const k = LAYER_KEYS[seg.variant];
      const far = new TilingSprite({ texture: tex[k.far], width: VIEW_W, height: 160 });
      far.y = g - 160 - 4;
      const mid = new TilingSprite({ texture: tex[k.mid], width: VIEW_W, height: 150 });
      mid.y = g - 150 + 2;
      const ground = new TilingSprite({ texture: tex[k.ground], width: seg.to - seg.from, height: 112 });
      ground.position.set(seg.from, g);
      this.root.addChild(far, mid);
      this.world.addChild(ground);
      this.segments.push({ ...seg, far, mid, ground });
    }

    // blend strip over each segment boundary (street → shrine ground)
    for (const seg of zone.segments.slice(1)) {
      const seam = new Sprite(tex.groundSeam);
      seam.position.set(seg.from - 24, g);
      this.world.addChild(seam);
      this.seams.push(seam);
    }

    this.fg = new TilingSprite({ texture: tex.fg, width: VIEW_W, height: 64 });
    this.fg.y = VIEW_H - 64 + 10;
    this.fg.alpha = 0.92;
    this.lights.blendMode = "add";

    for (const p of zone.props) {
      const s = new Sprite(propTexture(assets, tex, p.key));
      s.anchor.set(0.5, 1);
      s.position.set(p.x, p.y);
      s.zIndex = p.y;
      s.roundPixels = true;
      this.entities.addChild(s);
      this.propSprites.push({ key: p.key, sprite: s, id: p.id });
      if (p.dim && p.id) {
        s.tint = grey(DIM);
        this.gates.set(p.id, { sprite: s, b: DIM, target: DIM });
      }
      if (p.collider)
        this.colliders.push({ x: p.x + p.collider.x, y: p.y + p.collider.y, w: p.collider.w, h: p.collider.h });
      if (p.light) {
        const l = new Sprite(assets.shared.light);
        l.anchor.set(0.5);
        l.position.set(p.x + p.light.dx, p.y + p.light.dy);
        l.scale.set(p.light.r);
        l.tint = p.light.tint;
        this.lights.addChild(l);
        this.lightSprites.push(l);
      }
    }
    this.applyLightLevel();

    // interaction prompts
    this.keycap = new AnimatedSprite({ textures: frames(assets.shared.keycap, 13, 13, 2), animationSpeed: 2 / 60 });
    this.keycap.anchor.set(0.5, 1);
    this.keycap.visible = false;
    this.keycap.play();
    this.bubble = new AnimatedSprite({ textures: frames(assets.shared.bubble, 9, 11, 2), animationSpeed: 3 / 60 });
    this.bubble.anchor.set(0.5, 1);
    this.bubble.visible = false;
    this.bubble.play();
    this.overlay.addChild(this.keycap, this.bubble);

    this.world.addChild(this.entities, this.lights, this.overlay);
    this.root.addChild(this.world, this.fg);
  }

  addEntity(c: Container) {
    this.entities.addChild(c);
  }

  /** small dust puff at the feet (4 frames, then removed) */
  puff(x: number, y: number) {
    if (this.reducedMotion) return;
    const a = new AnimatedSprite({
      textures: frames(this.assets.shared.dust, 8, 8, 4),
      animationSpeed: 14 / 60,
      loop: false,
      autoUpdate: true,
    });
    a.anchor.set(0.5, 1);
    a.position.set(Math.round(x), Math.round(y));
    a.zIndex = y - 0.5;
    a.onComplete = () => a.destroy();
    this.entities.addChild(a);
    a.play();
  }

  /** show / hide the E keycap over an interactable and the "!" over the avatar */
  setPrompt(target: Interactable | null) {
    this.promptTarget = target;
    this.keycap.visible = !!target;
    this.bubble.visible = !!target;
  }

  /** light a journey gate (smoothly) */
  lightGate(id: string) {
    const g = this.gates.get(id);
    if (g) g.target = 1;
  }

  /** apply the camera (whole pixels), parallax, prompts and gate glow */
  update(camX: number, camY: number, avatarX: number, avatarY: number, dt: number) {
    this.t += dt;
    this.world.position.set(-camX, -camY);
    const pm = this.reducedMotion ? 0 : 1;
    this.sky.tilePosition.x = Math.round(-camX * PARALLAX.sky * pm);
    this.clouds.tilePosition.x = this.sky.tilePosition.x;
    this.celestial.x = Math.round(500 - camX * PARALLAX.celestial * pm);
    for (const s of this.segments) {
      const x0 = Math.max(0, Math.min(VIEW_W, s.from - camX));
      const x1 = Math.max(0, Math.min(VIEW_W, s.to - camX));
      for (const [layer, f] of [
        [s.far, PARALLAX.far],
        [s.mid, PARALLAX.mid],
      ] as const) {
        layer.visible = x1 > x0;
        layer.x = Math.round(x0);
        layer.width = Math.max(1, Math.round(x1 - x0));
        layer.tilePosition.x = Math.round(-(x0 + camX * f * pm));
      }
    }
    this.fg.tilePosition.x = Math.round(-camX * PARALLAX.fg);

    // prompts bob gently (2 px, stepped)
    const bob = this.reducedMotion ? 0 : Math.round(Math.sin(this.t * 4) + 1);
    if (this.promptTarget) this.keycap.position.set(this.promptTarget.prompt.x, this.promptTarget.prompt.y - bob);
    this.bubble.position.set(Math.round(avatarX), Math.round(avatarY - 50 - bob));

    // gates ease toward their target brightness
    for (const g of this.gates.values()) {
      if (g.b === g.target) continue;
      g.b = Math.min(g.target, g.b + dt * 1.4);
      g.sprite.tint = grey(g.b);
    }

    for (const c of this.entities.children) if (c.label === "dynamic") c.zIndex = c.y;
  }

  setTheme(tex: ThemeTextures, theme: ThemeName) {
    this.theme = theme;
    this.sky.texture = tex.sky;
    this.clouds.texture = tex.clouds;
    this.celestial.texture = tex.celestial;
    for (const s of this.segments) {
      const k = LAYER_KEYS[s.variant];
      s.far.texture = tex[k.far];
      s.mid.texture = tex[k.mid];
      s.ground.texture = tex[k.ground];
    }
    this.fg.texture = tex.fg;
    for (const seam of this.seams) seam.texture = tex.groundSeam;
    for (const { key, sprite } of this.propSprites) sprite.texture = propTexture(this.assets, tex, key);
    this.applyLightLevel();
  }

  private applyLightLevel() {
    const a = LIGHT_ALPHA[this.theme];
    this.lights.visible = a > 0;
    for (const l of this.lightSprites) l.alpha = a;
  }
}
