/**
 * Explore-mode engine. Imperative Pixi code only; React never runs in the frame loop.
 * - Renders at a fixed 640×360 and upscales the canvas by an INTEGER factor via CSS
 *   (image-rendering: pixelated); the host letterboxes the rest with a themed border.
 * - Delta-time update loop; ticker paused while the tab is hidden.
 * - Talks to the DOM UI only through callbacks (prompt / open / gate) and isPaused().
 */
import { Application } from "pixi.js";
import type { ThemeName } from "@/content/profile";
import { VIEW_H, VIEW_W } from "../config";
import { loadInitial, loadTheme, type LoadedAssets } from "../assets";
import { Input } from "../systems/input";
import { Camera } from "../systems/camera";
import { Collision } from "../systems/collision";
import { GateTracker, nearestInteractable } from "../systems/interact";
import { Avatar, Pet } from "../entities/Avatar";
import { TownScene } from "../scenes/TownScene";
import { EXTRA_COLLIDERS, TOWN, type Interactable } from "../zones/town";
import { audio } from "@/audio";

export interface GameOptions {
  host: HTMLElement;
  theme: ThemeName;
  reducedMotion: boolean;
  onProgress: (p: number) => void;
  onReadMode: () => void;
  /** a place was interacted with */
  onOpen: (it: Interactable) => void;
  /** the interactable in reach changed (null = none) */
  onPrompt: (it: Interactable | null) => void;
  /** the avatar walked through a journey gate */
  onGatePassed: (it: Interactable) => void;
  /** true while a DOM dialogue / modal is open */
  isPaused: () => boolean;
}

export class Game {
  private app = new Application();
  readonly input = new Input();
  private assets!: LoadedAssets;
  private scene!: TownScene;
  private camera!: Camera;
  private collision!: Collision;
  private avatar!: Avatar;
  private pet!: Pet;
  private gates!: GateTracker;
  private near: Interactable | null = null;
  private wasPaused = false;
  private destroyed = false;
  private ready = false;
  private resizeObs?: ResizeObserver;
  scale = 1;

  constructor(private opts: GameOptions) {}

  async init() {
    const { host } = this.opts;
    await this.app.init({
      width: VIEW_W,
      height: VIEW_H,
      background: 0x0d0a1f,
      antialias: false,
      roundPixels: true,
      resolution: 1,
      autoDensity: false,
      preference: "webgl",
    });
    if (this.destroyed) return this.app.destroy(true);
    const canvas = this.app.canvas;
    canvas.style.imageRendering = "pixelated";
    canvas.setAttribute("aria-hidden", "true"); // the DOM HUD + live region describe the game
    host.appendChild(canvas);
    this.fit();
    this.resizeObs = new ResizeObserver(() => this.fit());
    this.resizeObs.observe(host);

    this.assets = await loadInitial(this.opts.theme, this.opts.onProgress);
    if (this.destroyed) {
      this.app.destroy(true); // closed while loading
      return;
    }

    const zone = TOWN;
    this.scene = new TownScene(
      this.assets,
      this.assets.themes[this.opts.theme]!,
      this.opts.theme,
      zone,
      this.opts.reducedMotion,
    );
    this.collision = new Collision(zone.walkable, [...this.scene.colliders, ...EXTRA_COLLIDERS]);
    this.camera = new Camera(zone.width, zone.height, this.opts.reducedMotion);
    this.gates = new GateTracker(zone.interactables.filter((i) => i.kind === "gate"));

    this.avatar = new Avatar(this.assets.avatar);
    this.avatar.label = "dynamic";
    this.avatar.position.set(zone.spawn.x, zone.spawn.y);
    this.avatar.onDust = (x, y) => this.scene.puff(x, y);
    this.avatar.onStep = (left) => audio.sfx(left ? "step" : "step2", 0.9 + Math.random() * 0.2);
    this.avatar.onInteract = () => {
      if (this.near) this.opts.onOpen(this.near);
    };
    this.pet = new Pet(this.assets.shared.pet, this.assets.shared.petWalk);
    this.pet.label = "dynamic";
    this.pet.position.set(zone.spawn.x - 22, zone.spawn.y - 2);
    this.scene.addEntity(this.pet);
    this.scene.addEntity(this.avatar);
    this.camera.snapTo(zone.spawn.x, zone.spawn.y);
    this.app.stage.addChild(this.scene.root);
    this.avatar.wave();

    canvas.addEventListener("pointerdown", this.onPointer);
    document.addEventListener("visibilitychange", this.onVisibility);

    this.app.ticker.add((t) => this.tick(Math.min(t.deltaMS / 1000, 1 / 20)));
    this.ready = true;
  }

  private tick(dt: number) {
    const paused = this.opts.isPaused();
    if (paused !== this.wasPaused) {
      this.input.enabled = !paused;
      this.input.reset(); // no stuck keys / instant re-open across the modal boundary
      this.wasPaused = paused;
    }
    if (!paused) {
      const inp = this.input.snapshot();
      if (inp.readMode || inp.escape) {
        this.opts.onReadMode();
        return;
      }
      this.avatar.update(dt, inp, this.input, this.collision);
      this.pet.follow(this.avatar.x, this.avatar.y, this.avatar.facing, dt);

      const near = nearestInteractable(TOWN.interactables, this.avatar.x, this.avatar.y);
      if (near !== this.near) {
        this.near = near;
        this.scene.setPrompt(near);
        this.opts.onPrompt(near);
      }
      // interactive music: street ↔ shrine layers follow the avatar
      const seg = TOWN.segments.find((s) => this.avatar.x >= s.from && this.avatar.x < s.to);
      if (seg) audio.area(seg.variant);
      for (const g of this.gates.update(this.avatar.x, this.avatar.y)) {
        this.scene.lightGate(g.id);
        this.opts.onGatePassed(g);
      }
    }
    this.camera.update(this.avatar.x, this.avatar.y, dt);
    this.scene.update(this.camera.px, this.camera.py, this.avatar.x, this.avatar.y, dt);
  }

  private onPointer = (e: PointerEvent) => {
    if (!this.ready || this.opts.isPaused()) return;
    const rect = this.app.canvas.getBoundingClientRect();
    const ix = ((e.clientX - rect.left) / rect.width) * VIEW_W;
    const iy = ((e.clientY - rect.top) / rect.height) * VIEW_H;
    const wx = ix + this.camera.px;
    const wy = iy + this.camera.py;
    // clicking a place walks there; clicking it again while in reach opens it
    const hit = TOWN.interactables.find(
      (it) => Math.abs(wx - it.prompt.x) < 40 && wy > it.prompt.y - 10 && wy < it.y + 10,
    );
    if (hit && this.near?.id === hit.id) {
      this.opts.onOpen(hit);
      return;
    }
    const tx = hit ? hit.x : wx;
    const ty = hit ? hit.y + 8 : wy;
    this.input.target = { x: tx, y: Math.max(TOWN.walkable.y + 6, ty) };
  };

  private onVisibility = () => {
    if (document.hidden) this.app.ticker.stop();
    else this.app.ticker.start();
  };

  /** integer upscale that fits the host */
  fit() {
    const host = this.opts.host;
    const fitK = Math.min(host.clientWidth / VIEW_W, host.clientHeight / VIEW_H);
    // whole-number scale whenever it fits (crisp pixels); only tiny windows get a fractional shrink
    const k = fitK >= 1 ? Math.floor(fitK) : fitK;
    this.scale = k;
    const c = this.app.canvas;
    c.style.width = `${VIEW_W * k}px`;
    c.style.height = `${VIEW_H * k}px`;
  }

  async setTheme(theme: ThemeName) {
    if (!this.ready) return;
    const tex = await loadTheme(this.assets, theme);
    if (!this.destroyed) this.scene.setTheme(tex, theme);
  }

  /** open the place currently in reach (touch "E" button / keyboard via Avatar) */
  interact() {
    this.input.tapInteract();
  }

  destroy() {
    this.destroyed = true;
    this.input.destroy();
    this.resizeObs?.disconnect();
    document.removeEventListener("visibilitychange", this.onVisibility);
    try {
      this.app.canvas?.removeEventListener("pointerdown", this.onPointer);
      if (this.ready) this.app.destroy(true, { children: true });
    } catch {
      /* already torn down */
    }
  }
}
