/**
 * Nisha's avatar in Explore mode + her kitsune pet.
 * - 4 directions × idle / walk (run = walk at a faster rate) / interact; wave + look extras
 * - delta-time movement, per-axis collision (slides along obstacles)
 * - squash on stop, dust puff on direction change, look-around after LOOK_AFTER s idle
 * - click/tap-to-walk toward input.target
 * The container's position is the FOOT point (used for y-sorting).
 */
import { AnimatedSprite, Container, Graphics, Rectangle, Spritesheet, Texture } from "pixi.js";
import { DEPTH_FACTOR, FEET_H, FEET_W, FPS, LOOK_AFTER, RUN_SPEED, WALK_SPEED, type Facing } from "../config";
import type { Collision } from "../systems/collision";
import type { Input, InputSnapshot } from "../systems/input";

type Anim = "idle" | "walk" | "interact" | "wave" | "look";

const animSpeed = (fps: number) => fps / 60; // AnimatedSprite advances by ticker.deltaTime (60fps units)

export class Avatar extends Container {
  facing: Facing = "down";
  private sprite: AnimatedSprite;
  private sheet: Spritesheet;
  private current = "";
  private moving = false;
  private idleTime = 0;
  private interactTime = 0;
  private squash = 0;
  private stuckTime = 0;
  /** emitted when a dust puff should appear at the feet */
  onDust?: (x: number, y: number) => void;
  /** emitted on each footfall (walk frames 0 and 3); `left` alternates feet */
  onStep?: (left: boolean) => void;
  /** emitted on the interact action (Phase 3 hooks interactables here) */
  onInteract?: (facing: Facing) => void;

  constructor(sheet: Spritesheet) {
    super();
    this.sheet = sheet;
    const shadow = new Graphics().ellipse(0, -1, 8, 2.5).fill({ color: 0x000000, alpha: 0.25 });
    this.addChild(shadow);
    this.sprite = new AnimatedSprite({ textures: sheet.animations["idle_down"], autoUpdate: true });
    this.sprite.anchor.set(0.5, 46 / 48);
    this.sprite.onFrameChange = (f) => {
      if (this.current.startsWith("walk_") && (f === 0 || f === 3)) this.onStep?.(f === 0);
    };
    this.sprite.roundPixels = true;
    this.addChild(this.sprite);
    this.play("idle", FPS.idle);
  }

  private play(anim: Anim, fps: number, loop = true) {
    const key = anim === "wave" || anim === "look" ? anim : `${anim}_${this.facing}`;
    if (key === this.current) {
      this.sprite.animationSpeed = animSpeed(fps);
      return;
    }
    this.current = key;
    this.sprite.textures = this.sheet.animations[key];
    this.sprite.loop = loop;
    this.sprite.animationSpeed = animSpeed(fps);
    this.sprite.gotoAndPlay(0);
  }

  /** feet box used for interaction checks in Phase 3 */
  get feet() {
    return new Rectangle(this.x - FEET_W / 2, this.y - FEET_H, FEET_W, FEET_H);
  }

  update(dt: number, inp: InputSnapshot, input: Input, col: Collision) {
    // --- interacting: hold still while the interact anim plays
    if (this.interactTime > 0) {
      this.interactTime -= dt;
      if (this.interactTime <= 0) this.play("idle", FPS.idle);
      return;
    }
    if (inp.interact) {
      this.interactTime = 3 / FPS.interact + 0.08;
      this.play("interact", FPS.interact, false);
      this.onInteract?.(this.facing);
      input.target = null;
      return;
    }

    // --- desired direction: keys/joystick, else click-to-walk target
    let vx = inp.x;
    let vy = inp.y;
    if (!vx && !vy && input.target) {
      const dx = input.target.x - this.x;
      const dy = input.target.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 2) input.target = null;
      else {
        vx = dx / dist;
        vy = dy / dist;
      }
    }
    const len = Math.hypot(vx, vy);
    const wasMoving = this.moving;
    this.moving = len > 0.15;

    if (this.moving) {
      vx /= Math.max(1, len);
      vy /= Math.max(1, len);
      const speed = inp.run ? RUN_SPEED : WALK_SPEED;
      const prevFacing = this.facing;
      this.facing = Math.abs(vx) >= Math.abs(vy) ? (vx < 0 ? "left" : "right") : vy < 0 ? "up" : "down";
      if (wasMoving && prevFacing !== this.facing) this.onDust?.(this.x, this.y);
      const r = col.move(this.x, this.y, vx * speed * dt, vy * speed * DEPTH_FACTOR * dt, FEET_W, FEET_H);
      // give up on a click target if we're pinned against something
      if ((r.hitX || r.hitY) && input.target && r.x === this.x && r.y === this.y) {
        this.stuckTime += dt;
        if (this.stuckTime > 0.3) input.target = null;
      } else this.stuckTime = 0;
      this.position.set(r.x, r.y);
      this.play("walk", inp.run ? FPS.run : FPS.walk);
      this.idleTime = 0;
    } else {
      if (wasMoving) {
        this.squash = 1; // squash on stop
        this.play("idle", FPS.idle);
      }
      this.idleTime += dt;
      if (this.idleTime > LOOK_AFTER && this.current !== "look") {
        this.facing = "down";
        this.play("look", FPS.look, false);
        this.sprite.onComplete = () => {
          this.sprite.onComplete = undefined;
          this.idleTime = 0;
          this.play("idle", FPS.idle);
        };
      } else if (this.current !== "look") this.play("idle", FPS.idle);
    }

    // squash & stretch recovery (pixel-friendly: 2 steps)
    if (this.squash > 0) {
      this.squash = Math.max(0, this.squash - dt * 8);
      this.sprite.scale.set(this.squash > 0.5 ? 1.08 : 1.04, this.squash > 0.5 ? 0.92 : 0.96);
      if (this.squash === 0) this.sprite.scale.set(1, 1);
    }
  }

  /** stand facing the camera and wave (used on arrival) */
  wave() {
    this.facing = "down";
    this.play("wave", FPS.wave);
    this.idleTime = -2;
  }
}

/**
 * The kitsune: trots after the avatar with a little lag.
 * Moving → side-view trot, mirrored to face the direction of travel.
 * Standing → front-facing idle (tail sway, ear twitch, blink).
 */
export class Pet extends Container {
  private sprite: AnimatedSprite;
  private idle: Texture[];
  private walk: Texture[];
  private walking = false;
  private dir = 1; // 1 = facing right, -1 = facing left

  constructor(idleStrip: Texture, walkStrip: Texture) {
    super();
    const cut = (strip: Texture) =>
      [0, 1, 2, 3].map((i) => new Texture({ source: strip.source, frame: new Rectangle(i * 44, 0, 44, 32) }));
    this.idle = cut(idleStrip);
    this.walk = cut(walkStrip);
    const shadow = new Graphics().ellipse(0, -1, 7, 2).fill({ color: 0x000000, alpha: 0.22 });
    this.addChild(shadow);
    this.sprite = new AnimatedSprite({ textures: this.idle, autoUpdate: true, animationSpeed: animSpeed(3.3) });
    this.sprite.anchor.set(0.5, 31 / 32);
    this.sprite.play();
    this.addChild(this.sprite);
  }

  /** follow a point beside/behind the avatar */
  follow(ax: number, ay: number, facing: Facing, dt: number) {
    const off = { down: [-22, -2], up: [22, 4], left: [24, 1], right: [-24, 1] }[facing];
    const tx = ax + off[0];
    const ty = ay + off[1];
    const k = 1 - Math.exp(-5 * dt);
    const vx = ((tx - this.x) * k) / Math.max(dt, 1e-4);
    const vy = ((ty - this.y) * k) / Math.max(dt, 1e-4);
    this.x += (tx - this.x) * k;
    this.y += (ty - this.y) * k;

    // hysteresis so she doesn't flicker between trot and idle at walking pace
    const speed = Math.hypot(vx, vy);
    const moving = this.walking ? speed > 6 : speed > 14;
    if (moving && Math.abs(vx) > 4) this.dir = vx < 0 ? -1 : 1; // keep last side when moving straight up/down
    if (moving !== this.walking) {
      this.walking = moving;
      this.sprite.textures = moving ? this.walk : this.idle;
      this.sprite.gotoAndPlay(0);
    }
    if (moving)
      this.sprite.animationSpeed = animSpeed(Math.min(14, 7 + speed / 12)); // faster trot when running
    else this.sprite.animationSpeed = animSpeed(3.3);
    this.sprite.scale.x = moving ? this.dir : 1; // the idle is front-facing, never mirrored
  }
}
