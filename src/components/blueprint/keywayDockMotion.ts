import type { PaperCorner, SheetBounds } from "./paperSurface.ts";

export const OPEN_DOCK_MS = 580;
export const CLOSE_FALL_MS = 740;
export const TEAR_DISTANCE = 88;
export const REST_ANGLE = Math.PI / 4;
const SPRING_STIFFNESS = 320;
const AIR_DAMPING = 30;
const FALL_DRAG = 0.96;
const FALL_START = 0.23;
export const UNZIP_END = 0.36;
const ELASTIC_LIMIT = TEAR_DISTANCE * 0.5;
const CLEARANCE = 1.35;
const MAX_STEP = 1 / 120;
const TO_RADIANS = Math.PI / 180;

export interface Pull {
  corner: PaperCorner;
  distance: number;
  direction: number;
}

export interface SheetPose extends Pull {
  rotation: number;
  offsetX: number;
  offsetY: number;
  elevation: number;
  bow: number;
  released: number;
}

export function progressBetween(position: number, start: number, end: number): number {
  const ratio = Math.max(0, Math.min(1, (position - start) / (end - start)));
  return ratio * ratio * (3 - 2 * ratio);
}

export function createPull(): Pull {
  return { corner: "top", distance: 0, direction: REST_ANGLE };
}

interface Spring {
  position: number;
  speed: number;
}

// Semi-implicit, unit-mass bending mode. Substep a slow frame instead of stiffening the paper.
export function stepSpring(spring: Spring, target: number, seconds: number): boolean {
  for (let remaining = seconds; remaining > 0; remaining -= MAX_STEP) {
    const step = Math.min(MAX_STEP, remaining);
    const force = SPRING_STIFFNESS * (target - spring.position) - AIR_DAMPING * spring.speed;
    spring.speed += force * step;
    spring.position += spring.speed * step;
  }
  if (Math.abs(spring.position - target) > 0.05 || Math.abs(spring.speed) > 0.5) return true;
  spring.position = target;
  spring.speed = 0;
  return false;
}

export function liftPose(pull: Pull): SheetPose {
  const tension = progressBetween(pull.distance, ELASTIC_LIMIT, TEAR_DISTANCE * 2);
  const direction = pull.corner === "top" ? 1 : -1;
  return {
    ...pull,
    rotation: direction * tension * 0.016,
    offsetX: 12 * tension,
    offsetY: direction * 5 * tension,
    elevation: tension * 5,
    bow: tension * 23,
    released: progressBetween(pull.distance, TEAR_DISTANCE * 0.7, TEAR_DISTANCE * 2) * 0.72,
  };
}

export function attachPose(progress: number, width: number, grip = createPull()): SheetPose {
  const glide = (1 - progress) ** 4.4;
  const seating = 1 - progressBetween(progress, 0.42, 0.9);
  const settle = Math.sin(Math.PI * progressBetween(progress, 0.84, 1));
  return {
    ...grip,
    distance: grip.distance * Math.sin(Math.PI * progress),
    rotation: 2.2 * TO_RADIANS * (1 - progress) ** 3.2,
    offsetX: width * 1.02 * glide,
    offsetY: -16 * seating + settle * 1.4,
    elevation: 24 * seating,
    bow: 18 * Math.sin(progress * Math.PI),
    released: 1 - progressBetween(progress, 0.76, 1),
  };
}

// Integrated vertical displacement for dv/dt = gravity - drag * velocity, starting at rest.
function fallingDistance(seconds: number, gravity: number): number {
  return gravity * (seconds + Math.expm1(-FALL_DRAG * seconds) / FALL_DRAG) / FALL_DRAG;
}

export function fallPose(progress: number, bounds: SheetBounds, grip: Pull): SheetPose {
  const initial = liftPose(grip);
  const sign = grip.corner === "top" ? 1 : -1;
  const rip = progressBetween(progress, 0, UNZIP_END);
  const falling = Math.max(0, (progress - FALL_START) / (1 - FALL_START));
  const duration = (1 - FALL_START) * CLOSE_FALL_MS / 1000;
  const travel = bounds.height * CLEARANCE + bounds.width * 0.36;
  const gravity = travel / fallingDistance(duration, 1);
  const flex = Math.sin(falling * Math.PI);
  return {
    corner: grip.corner,
    direction: grip.direction,
    distance: grip.distance * (1 - falling) + 68 * rip * (1 - falling),
    rotation: initial.rotation + sign * TO_RADIANS * (2 * rip + 17 * falling ** 1.4),
    offsetX: initial.offsetX + rip * 18 + 158 * falling ** 1.3,
    offsetY: initial.offsetY - sign * 10 * rip + fallingDistance(falling * duration, gravity),
    elevation: initial.elevation + rip * 12 + flex * 24,
    bow: initial.bow * (1 - falling) + rip * 18 + flex * 46,
    released: initial.released + (1 - initial.released) * rip,
  };
}
