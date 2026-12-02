/**
 * The town (Phase 3): one continuous world with two art segments.
 *   Street (0–1700):  Station (title) · Departures board + post box (Contact) · Ramen-ya (About)
 *                     · Arcade "GAMES" with 4 project cabinets (Projects) · Tech shop (Skills)
 *   Shrine (1700–3300): great torii entrance · 7 milestone gates (Journey) · ema board (Achievements)
 * Pure data: the scene and interaction system build themselves from this.
 * Coordinates are world px; a prop's (x, y) is its bottom-centre "foot" point (y-sort key).
 */
import { journey, projects } from "@/content/profile";
import type { Rect } from "../systems/collision";
import type { PropKey } from "../assets";

export type Variant = "street" | "shrine";
export type InteractKind = "station" | "departures" | "letter" | "about" | "project" | "skills" | "gate" | "ema";

export interface PropDef {
  key: PropKey;
  x: number;
  y: number;
  /** stable id so interactables / gates can address the sprite */
  id?: string;
  /** collider relative to the foot point */
  collider?: Rect;
  /** additive light relative to the foot point (evening / night) */
  light?: { dx: number; dy: number; r: number; tint: number };
  /** start dimmed (journey gates light up as you pass) */
  dim?: boolean;
}

export interface Interactable {
  id: string;
  kind: InteractKind;
  /** project id or journey stop id */
  ref?: string;
  label: string;
  /** anchor (world px) */
  x: number;
  y: number;
  /** trigger area relative to the anchor; the avatar's feet must be inside */
  trigger: Rect;
  /** where the E keycap floats (world px) */
  prompt: { x: number; y: number };
}

export interface ZoneDef {
  id: string;
  width: number;
  height: number;
  groundY: number;
  walkable: Rect;
  spawn: { x: number; y: number };
  segments: { from: number; to: number; variant: Variant }[];
  props: PropDef[];
  interactables: Interactable[];
}

const GROUND_Y = 248;
const BACK = GROUND_Y + 4;
const SHRINE_X = 1700;
const PATH_Y = 306; // shrine gates stand on the middle of the path

const lampAt = (x: number): PropDef => ({
  key: "lamp",
  x,
  y: 263,
  collider: { x: -3, y: -4, w: 6, h: 4 },
  light: { dx: 0, dy: -82, r: 1.4, tint: 0xffe3a8 },
});
const benchAt = (x: number): PropDef => ({ key: "bench", x, y: 270, collider: { x: -19, y: -5, w: 38, h: 5 } });
const treeAt = (x: number): PropDef => ({ key: "tree", x, y: 357, collider: { x: -14, y: -8, w: 28, h: 8 } });
const toroAt = (x: number, y = 266): PropDef => ({
  key: "toro",
  x,
  y,
  collider: { x: -7, y: -4, w: 14, h: 4 },
  light: { dx: 0, dy: -26, r: 0.8, tint: 0xffb648 },
});
/** front-facing torii on the path: the avatar walks between the posts */
const gateAt = (x: number, id?: string, dim = false): PropDef => ({
  key: "toriiGate",
  id,
  x,
  y: PATH_Y,
  dim,
  // two post bases (the gap between them is walkable)
  collider: { x: -44, y: -5, w: 14, h: 5 },
});
const gatePost2 = (x: number): Rect => ({ x: x + 22, y: PATH_Y - 5, w: 14, h: 5 });

const CAB_X = [945, 980, 1020, 1055];
const GATE_X0 = 1930;
const GATE_STEP = 172;

const cabinets: PropDef[] = projects.map((p, i) => ({
  key: `cab_${p.cabinetColor}` as PropKey,
  id: `cab-${p.id}`,
  x: CAB_X[i],
  y: 272,
  collider: { x: -12, y: -6, w: 24, h: 6 },
  light: { dx: 0, dy: -30, r: 0.7, tint: 0x9af4fb },
}));

const journeyGates: PropDef[] = journey.map((j, i) => gateAt(GATE_X0 + i * GATE_STEP, `gate-${j.id}`, true));

export const TOWN: ZoneDef = {
  id: "town",
  width: 3300,
  height: 360,
  groundY: GROUND_Y,
  walkable: { x: 8, y: GROUND_Y + 6, w: 3300 - 16, h: 360 - GROUND_Y - 8 },
  spawn: { x: 250, y: 300 },
  segments: [
    { from: 0, to: SHRINE_X, variant: "street" },
    { from: SHRINE_X, to: 3300, variant: "shrine" },
  ],
  props: [
    // --- street: back row buildings
    { key: "station", x: 200, y: BACK, light: { dx: 0, dy: -96, r: 2.4, tint: 0xfff1c9 } },
    { key: "departures", id: "departures", x: 405, y: 266, collider: { x: -26, y: -5, w: 52, h: 5 } },
    { key: "postbox", id: "postbox", x: 470, y: 262, collider: { x: -10, y: -6, w: 20, h: 6 } },
    { key: "ramenya", x: 640, y: BACK, light: { dx: 0, dy: -30, r: 2.2, tint: 0xffb648 } },
    {
      key: "vending",
      x: 760,
      y: 264,
      collider: { x: -13, y: -6, w: 26, h: 6 },
      light: { dx: 0, dy: -34, r: 0.9, tint: 0x9af4fb },
    },
    { key: "arcade", x: 1000, y: BACK, light: { dx: 0, dy: -110, r: 2.6, tint: 0xff3ea5 } },
    ...cabinets,
    { key: "techshop", x: 1280, y: BACK, light: { dx: -60, dy: -90, r: 1.4, tint: 0x35e3f2 } },
    lampAt(330),
    lampAt(560),
    lampAt(860),
    lampAt(1160),
    lampAt(1450),
    benchAt(1390),
    benchAt(1560),
    treeAt(120),
    treeAt(520),
    treeAt(880),
    treeAt(1330),
    treeAt(1620),
    // --- shrine (a bamboo grove stands on the seam and hides the background switch)
    { key: "bamboo", x: SHRINE_X - 6, y: 262, collider: { x: -26, y: -6, w: 52, h: 6 } },
    { key: "bamboo", x: SHRINE_X + 18, y: 256 },
    gateAt(SHRINE_X + 70), // great entrance torii
    toroAt(SHRINE_X + 10),
    toroAt(SHRINE_X + 130),
    ...journeyGates,
    ...journey.flatMap((_, i) => (i % 2 ? [] : [toroAt(GATE_X0 + i * GATE_STEP + 86, 262)])),
    { key: "ema", id: "ema", x: 3140, y: 270, collider: { x: -78, y: -6, w: 156, h: 6 } },
    toroAt(3040),
    toroAt(3240),
    treeAt(SHRINE_X + 230),
    treeAt(2560),
    treeAt(3270),
  ],
  interactables: [
    {
      id: "station",
      kind: "station",
      label: "Station name board",
      x: 200,
      y: 262,
      trigger: { x: -60, y: -10, w: 120, h: 26 },
      prompt: { x: 200, y: 150 },
    },
    {
      id: "departures",
      kind: "departures",
      label: "Departures board: GitHub, LinkedIn, email, resume",
      x: 405,
      y: 266,
      trigger: { x: -32, y: -8, w: 64, h: 30 },
      prompt: { x: 405, y: 200 },
    },
    {
      id: "postbox",
      kind: "letter",
      label: "Post box: write Nisha a letter",
      x: 470,
      y: 262,
      trigger: { x: -18, y: -8, w: 36, h: 30 },
      prompt: { x: 470, y: 196 },
    },
    {
      id: "ramenya",
      kind: "about",
      label: "Ramen-ya: about Nisha",
      x: 640,
      y: 258,
      trigger: { x: -50, y: -6, w: 100, h: 26 },
      prompt: { x: 640, y: 166 },
    },
    ...projects.map<Interactable>((p, i) => ({
      id: `cab-${p.id}`,
      kind: "project",
      ref: p.id,
      label: `Arcade cabinet ${i + 1}P: ${p.name}`,
      x: CAB_X[i],
      y: 272,
      trigger: { x: -16, y: -6, w: 32, h: 28 },
      prompt: { x: CAB_X[i], y: 214 },
    })),
    {
      id: "techshop",
      kind: "skills",
      label: "Tech shop: skills inventory",
      x: 1280,
      y: 258,
      trigger: { x: -60, y: -6, w: 120, h: 26 },
      prompt: { x: 1280, y: 150 },
    },
    ...journey.map<Interactable>((j, i) => ({
      id: `gate-${j.id}`,
      kind: "gate",
      ref: j.id,
      label: `Torii gate: ${j.title}`,
      x: GATE_X0 + i * GATE_STEP,
      y: PATH_Y,
      trigger: { x: -30, y: -40, w: 60, h: 70 },
      prompt: { x: GATE_X0 + i * GATE_STEP, y: PATH_Y - 140 },
    })),
    {
      id: "ema",
      kind: "ema",
      label: "Ema board: achievements",
      x: 3140,
      y: 270,
      trigger: { x: -80, y: -6, w: 160, h: 28 },
      prompt: { x: 3140, y: 156 },
    },
  ],
};

/** extra colliders for the second post of every front-facing torii */
export const EXTRA_COLLIDERS: Rect[] = TOWN.props.filter((p) => p.key === "toriiGate").map((p) => gatePost2(p.x));
