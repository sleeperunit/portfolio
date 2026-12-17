import { COIL_PITCH, HOLE_X } from "./notebookLight.ts";

export interface Position {
  x: number;
  y: number;
}

export interface Binding {
  paperLeft: number;
  top: number;
  bottom: number;
  scrollTop: number;
}

export interface Habitat {
  width: number;
  height: number;
  binding: Binding | null;
}

const HALF_PITCH = COIL_PITCH / 2;
const RIM_RADIUS = 4.8;
const SHELL_CLEARANCE = RIM_RADIUS + 7.8;
const FOOT_CLEARANCE = RIM_RADIUS + 0.65;
const APPROACH_RANGE = COIL_PITCH * 1.65;
const MIN_CROSSING_COSINE = 0.4;
const WIRE_ARCH = 4;
const WIRE_RADIUS = 3;
const CLIMB_REACH = 7;
export const COIL_HEIGHT = 4.6;

export function clamp(amount: number, minimum: number, maximum: number): number {
  return Math.max(minimum, Math.min(maximum, amount));
}

export function ease(fraction: number): number {
  const progress = clamp(fraction, 0, 1);
  return progress * progress * (3 - 2 * progress);
}

export function normalizeAngle(angle: number): number {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

function nearestRow(binding: Binding, ordinate: number): number {
  const firstRow = binding.top + HALF_PITCH - (binding.scrollTop % COIL_PITCH);
  return firstRow + Math.round((ordinate - firstRow) / COIL_PITCH) * COIL_PITCH;
}

// Aim through the notch before reaching the rim, without replacing the underlying wander heading.
export function crossingHeading(position: Position, course: number, binding: Binding | null): number {
  if (!binding) return course;
  const remaining = binding.paperLeft + HOLE_X - position.x;
  const direction = Math.cos(course);
  if (remaining * direction <= 0 || Math.abs(remaining) > APPROACH_RANGE) return course;
  if (Math.abs(direction) < MIN_CROSSING_COSINE) return course;

  const row = nearestRow(binding, position.y);
  if (row < binding.top || row > binding.bottom) return course;
  const gap = row + (position.y < row ? -HALF_PITCH : HALF_PITCH);
  const lead = Math.max(1, Math.abs(remaining) - SHELL_CLEARANCE);
  return Math.atan2(gap - position.y, Math.sign(remaining) * lead);
}

// Resolve residual penetration after inertial turns, scroll changes or a landing.
function clearRim(position: Position, binding: Binding, clearance: number): void {
  const across = position.x - binding.paperLeft - HOLE_X;
  if (Math.abs(across) >= clearance) return;
  const row = nearestRow(binding, position.y);
  if (row < binding.top || row > binding.bottom) return;
  const along = position.y - row;
  const distance = Math.hypot(across, along);
  if (distance >= clearance) return;
  if (distance === 0) {
    position.y += clearance;
    return;
  }
  position.x = binding.paperLeft + HOLE_X + across * clearance / distance;
  position.y = row + along * clearance / distance;
}

// The wire bows upwards between the spine and the hole. A wider support footprint
// lets the thorax start rising as the front legs mount the wire, before the rear pair follows.
function wireHeight(position: Position, binding: Binding, reach: number): number {
  const across = Math.abs(position.x - binding.paperLeft) / HOLE_X;
  if (across >= 1) return 0;
  const arch = 1 - across * across;
  const row = nearestRow(binding, position.y + WIRE_ARCH * arch);
  if (row < binding.top || row > binding.bottom) return 0;
  const fromWire = position.y - (row - WIRE_ARCH * arch);
  return COIL_HEIGHT * arch * ease(1 - Math.abs(fromWire) / reach);
}

export function supportBody(position: Position, binding: Binding | null): number {
  if (!binding) return 0;
  clearRim(position, binding, SHELL_CLEARANCE);
  return wireHeight(position, binding, CLIMB_REACH);
}

export function supportFoot(foot: Position, binding: Binding): number {
  clearRim(foot, binding, FOOT_CLEARANCE);
  return wireHeight(foot, binding, WIRE_RADIUS);
}
