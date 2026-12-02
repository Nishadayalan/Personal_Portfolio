/**
 * Camera: follows a target with a horizontal dead zone and exponential
 * smoothing (frame-rate independent), clamped to the world, and always
 * snapped to whole pixels when applied.
 */
import { CAM_DEADZONE, CAM_SMOOTH, VIEW_H, VIEW_W } from "../config";

export class Camera {
  /** top-left of the view in world px (float; round when applying) */
  x = 0;
  y = 0;
  constructor(
    private worldW: number,
    private worldH: number,
    private reducedMotion = false,
  ) {}

  /** jump straight to a target (spawn, fast travel) */
  snapTo(tx: number, ty: number) {
    this.x = this.clampX(tx - VIEW_W / 2);
    this.y = this.clampY(ty - VIEW_H / 2);
  }

  update(tx: number, ty: number, dt: number) {
    const centreX = this.x + VIEW_W / 2;
    let goalX = this.x;
    if (tx > centreX + CAM_DEADZONE) goalX = tx - CAM_DEADZONE - VIEW_W / 2;
    else if (tx < centreX - CAM_DEADZONE) goalX = tx + CAM_DEADZONE - VIEW_W / 2;
    const goalY = ty - VIEW_H / 2;
    const k = this.reducedMotion ? 1 : 1 - Math.exp(-CAM_SMOOTH * dt);
    this.x = this.clampX(this.x + (goalX - this.x) * k);
    this.y = this.clampY(this.y + (goalY - this.y) * k);
  }

  get px() {
    return Math.round(this.x);
  }
  get py() {
    return Math.round(this.y);
  }

  private clampX(x: number) {
    return Math.max(0, Math.min(this.worldW - VIEW_W, x));
  }
  private clampY(y: number) {
    return Math.max(0, Math.min(this.worldH - VIEW_H, y));
  }
}
