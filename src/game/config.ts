/** Explore-mode constants. All distances are in internal (art) pixels. */
export const VIEW_W = 640;
export const VIEW_H = 360;

/** Movement speeds, px per second (delta-time based; never frame-rate dependent). */
export const WALK_SPEED = 62;
export const RUN_SPEED = 112;
/** Vertical movement is a bit slower: the street is seen at a 3/4 angle. */
export const DEPTH_FACTOR = 0.72;

/** Animation rates (frames per second). */
export const FPS = { idle: 5, walk: 11, run: 15, interact: 10, wave: 8, look: 3 } as const;

/** Seconds of standing still before the avatar looks around. */
export const LOOK_AFTER = 6;

/** Camera: dead zone half-width (px) and smoothing rate (higher = snappier). */
export const CAM_DEADZONE = 36;
export const CAM_SMOOTH = 6;

/** Feet collision box of the avatar (centred on x, ending at the feet). */
export const FEET_W = 12;
export const FEET_H = 5;

export type Facing = "down" | "left" | "right" | "up";
