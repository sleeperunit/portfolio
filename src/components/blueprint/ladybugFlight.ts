import { clamp, ease, normalizeAngle, type Habitat, type Position } from "./ladybugTerrain.ts";

interface FlightPose extends Position {
  heading: number;
  elevation: number;
}

export interface Flight {
  origin: FlightPose;
  destination: Position;
  elapsed: number;
  duration: number;
  peak: number;
  spread: number;
  beat: number;
}

const LANDING_MARGIN = 36;
const SPINE_INSET = 48;
const PAGE_INSET = 72;
const CRUISE_SPEED = 460;
const MIN_AIR_TIME = 0.85;
const MAX_AIR_TIME = 2.2;
const OPEN_TIME = 0.19;
const CLOSE_TIME = 0.22;
const BEATS_PER_SECOND = 13;
const MAX_ALTITUDE = 68;
const MIN_ALTITUDE = 28;
const BANK_DISTANCE = 32;

function landingSite(origin: Position, habitat: Habitat): Position {
  const { width, height, binding } = habitat;
  const margin = Math.min(LANDING_MARGIN, height / 4, width / 4);
  const landingY = margin + (height - margin * 2) * (0.2 + Math.random() * 0.6);
  if (!binding) {
    const opposite = origin.x < width / 2 ? 0.78 : 0.22;
    return { x: clamp(width * opposite, margin, width - margin), y: landingY };
  }

  const onPaper = origin.x >= binding.paperLeft;
  const landingX = onPaper
    ? binding.paperLeft - SPINE_INSET
    : binding.paperLeft + PAGE_INSET + Math.random() * (width - binding.paperLeft) / 2;
  return { x: clamp(landingX, margin, width - margin), y: landingY };
}

export function launch(pose: FlightPose, habitat: Habitat): Flight {
  const destination = landingSite(pose, habitat);
  const distance = Math.hypot(destination.x - pose.x, destination.y - pose.y);
  return {
    origin: { x: pose.x, y: pose.y, elevation: pose.elevation, heading: pose.heading },
    destination,
    elapsed: 0,
    duration: clamp(distance / CRUISE_SPEED, MIN_AIR_TIME, MAX_AIR_TIME),
    peak: clamp(distance / 5, MIN_ALTITUDE, MAX_ALTITUDE),
    spread: 0,
    beat: 0,
  };
}

export function advanceFlight(pose: FlightPose, flight: Flight, seconds: number): boolean {
  flight.elapsed += seconds;
  const { elapsed, duration, origin, destination } = flight;
  const remaining = OPEN_TIME + duration + CLOSE_TIME - elapsed;
  flight.spread = ease(elapsed / OPEN_TIME) * ease(remaining / CLOSE_TIME);
  flight.beat = Math.sin(elapsed * BEATS_PER_SECOND * Math.PI * 2);

  const progress = ease((elapsed - OPEN_TIME) / duration);
  const across = destination.x - origin.x;
  const down = destination.y - origin.y;
  const bank = Math.min(BANK_DISTANCE, Math.abs(across) / 4, destination.y / 2, origin.y / 2);
  const elevationArc = Math.sin(Math.PI * progress);
  pose.x = origin.x + across * progress;
  pose.y = origin.y + down * progress - bank * elevationArc;
  pose.elevation = origin.elevation * (1 - progress) + flight.peak * elevationArc;

  const tangent = Math.atan2(down - bank * Math.PI * Math.cos(Math.PI * progress), across);
  const turn = normalizeAngle(tangent - origin.heading);
  pose.heading = normalizeAngle(origin.heading + turn * ease(elapsed / (OPEN_TIME * 2)));
  return remaining <= 0;
}
