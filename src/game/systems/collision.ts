/**
 * Rect collision for the avatar's feet box against the zone's colliders and
 * walkable bounds. Movement is resolved per axis so the avatar slides along
 * obstacles instead of sticking to them.
 */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export class Collision {
  constructor(
    private bounds: Rect,
    private colliders: Rect[],
  ) {}

  private blocked(r: Rect) {
    const b = this.bounds;
    if (r.x < b.x || r.y < b.y || r.x + r.w > b.x + b.w || r.y + r.h > b.y + b.h) return true;
    return this.colliders.some((c) => overlaps(r, c));
  }

  /**
   * Move a feet box (centre-bottom at fx,fy) by dx,dy. Returns the resolved
   * position and whether each axis was blocked.
   */
  move(fx: number, fy: number, dx: number, dy: number, fw: number, fh: number) {
    const box = (x: number, y: number): Rect => ({ x: x - fw / 2, y: y - fh, w: fw, h: fh });
    let x = fx;
    let y = fy;
    let hitX = false;
    let hitY = false;
    if (dx) {
      if (!this.blocked(box(x + dx, y))) x += dx;
      else hitX = true;
    }
    if (dy) {
      if (!this.blocked(box(x, y + dy))) y += dy;
      else hitY = true;
    }
    return { x, y, hitX, hitY };
  }
}
