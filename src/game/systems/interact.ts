/**
 * Interaction: finds the interactable whose trigger contains the avatar's feet
 * (nearest anchor wins), and tracks journey gates the avatar has walked through.
 */
import type { Interactable } from "../zones/town";

export function nearestInteractable(list: Interactable[], fx: number, fy: number): Interactable | null {
  let best: Interactable | null = null;
  let bestD = Infinity;
  for (const it of list) {
    const t = it.trigger;
    const inside = fx >= it.x + t.x && fx <= it.x + t.x + t.w && fy >= it.y + t.y && fy <= it.y + t.y + t.h;
    if (!inside) continue;
    const d = Math.hypot(fx - it.x, fy - it.y);
    if (d < bestD) {
      bestD = d;
      best = it;
    }
  }
  return best;
}

/** Gates count as "passed" once the avatar walks through their opening. */
export class GateTracker {
  private passed = new Set<string>();
  constructor(private gates: Interactable[]) {}

  /** returns gates passed this frame */
  update(fx: number, fy: number): Interactable[] {
    const out: Interactable[] = [];
    for (const g of this.gates) {
      if (this.passed.has(g.id)) continue;
      if (Math.abs(fx - g.x) < 14 && fy > g.y - 70 && fy < g.y + 50) {
        this.passed.add(g.id);
        out.push(g);
      }
    }
    return out;
  }

  get count() {
    return this.passed.size;
  }
}
