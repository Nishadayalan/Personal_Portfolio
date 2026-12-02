/**
 * Unified input: keyboard (WASD / arrows, Shift run, E/Enter/Space interact,
 * Esc, M, R), click/tap-to-walk targets, and a virtual joystick vector fed by
 * the DOM touch controls. The game reads a snapshot each frame.
 */
export interface InputSnapshot {
  /** movement vector from keys or joystick, each axis -1..1 */
  x: number;
  y: number;
  run: boolean;
  /** true only on the frame the key was pressed */
  interact: boolean;
  escape: boolean;
  map: boolean;
  readMode: boolean;
}

const KEYMAP: Record<string, "up" | "down" | "left" | "right"> = {
  KeyW: "up",
  ArrowUp: "up",
  KeyS: "down",
  ArrowDown: "down",
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
};

export class Input {
  private held = new Set<string>();
  private pressed = new Set<string>();
  private joy = { x: 0, y: 0 };
  private interactTap = false;
  /** world-space walk target set by click/tap (null when none) */
  target: { x: number; y: number } | null = null;
  /** false while a dialogue / modal is open: keys belong to the DOM UI then */
  enabled = true;

  private onDown = (e: KeyboardEvent) => {
    if (!this.enabled) return;
    // don't steal keys while typing in a form field
    const el = e.target as HTMLElement | null;
    if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
    if (KEYMAP[e.code] || e.code === "Space") e.preventDefault();
    if (!this.held.has(e.code)) this.pressed.add(e.code);
    this.held.add(e.code);
    if (KEYMAP[e.code]) this.target = null; // keys cancel click-to-walk
  };
  private onUp = (e: KeyboardEvent) => this.held.delete(e.code);
  private onBlur = () => this.held.clear();

  constructor() {
    window.addEventListener("keydown", this.onDown);
    window.addEventListener("keyup", this.onUp);
    window.addEventListener("blur", this.onBlur);
  }

  /** drop held keys / pending presses (e.g. when a modal opens or closes) */
  reset() {
    this.held.clear();
    this.pressed.clear();
    this.joy.x = this.joy.y = 0;
    this.interactTap = false;
    this.target = null;
  }

  setJoystick(x: number, y: number) {
    this.joy.x = x;
    this.joy.y = y;
    if (x || y) this.target = null;
  }
  tapInteract() {
    this.interactTap = true;
  }

  snapshot(): InputSnapshot {
    const h = this.held;
    const dir = (d: string) => Object.entries(KEYMAP).some(([code, v]) => v === d && h.has(code));
    let x = (dir("right") ? 1 : 0) - (dir("left") ? 1 : 0);
    let y = (dir("down") ? 1 : 0) - (dir("up") ? 1 : 0);
    if (!x && !y) {
      x = this.joy.x;
      y = this.joy.y;
    }
    const p = this.pressed;
    const snap: InputSnapshot = {
      x,
      y,
      run: h.has("ShiftLeft") || h.has("ShiftRight") || Math.hypot(this.joy.x, this.joy.y) > 0.92,
      interact: p.has("KeyE") || p.has("Enter") || p.has("Space") || this.interactTap,
      escape: p.has("Escape"),
      map: p.has("KeyM"),
      readMode: p.has("KeyR"),
    };
    this.pressed.clear();
    this.interactTap = false;
    return snap;
  }

  destroy() {
    window.removeEventListener("keydown", this.onDown);
    window.removeEventListener("keyup", this.onUp);
    window.removeEventListener("blur", this.onBlur);
  }
}
