import type { PaperSurface, SurfacePoint } from "./paperSurface";
import { clamp, type Position } from "./ladybugTerrain.ts";

export type MovingPaper = PaperSurface;
type ProjectedPoint = SurfacePoint;

interface Perch {
  across: number;
  down: number;
  rest: Position;
  heading: number;
}

interface Visitor extends Position {
  heading: number;
  elevation: number;
}

export interface PaperContact {
  phase: MovingPaper["phase"] | null;
  perch: Perch | null;
  occluder: ProjectedPoint[] | null;
  edgeDistance: number;
}

export function newContact(): PaperContact {
  return { phase: null, perch: null, occluder: null, edgeDistance: Infinity };
}

const TANGENT_SPAN = 5;
const EDGE_STEPS = 8;
const INSPECTION_RANGE = 84;
const PERSONAL_SPACE = 18;
const REACTION_TIME = 0.16;
const EDGE_CLEARANCE = 2;
const SHADOW_REACH = 32;

function perchOnSheet(visitor: Visitor, paper: MovingPaper): Perch | null {
  if (paper.width <= 0 || paper.height <= 0) return null;
  const across = (visitor.x - paper.left) / paper.width;
  const down = (visitor.y - paper.top) / paper.height;
  if (across < 0 || across > 1 || down < 0 || down > 1) return null;
  return { across, down, heading: visitor.heading, rest: { x: visitor.x, y: visitor.y } };
}

// A material coordinate survives motion reversals and the lift-to-fall handoff.
// Sample a second point for the local tangent rather than guessing a CSS rotation.
function ride(visitor: Visitor, perch: Perch, paper: MovingPaper): void {
  const localX = paper.width * perch.across;
  const localY = paper.height * perch.down;
  perch.rest.x = paper.left + localX;
  perch.rest.y = paper.top + localY;
  const center = paper.project(localX, localY);
  const forward = paper.project(
    localX + Math.cos(perch.heading) * TANGENT_SPAN,
    localY + Math.sin(perch.heading) * TANGENT_SPAN,
  );
  visitor.x = center.x;
  visitor.y = center.y;
  visitor.elevation = Math.max(0, center.z);
  visitor.heading = Math.atan2(forward.y - center.y, forward.x - center.x);
}

function dismount(visitor: Visitor, contact: PaperContact, falling: boolean): "cancelled" | "released" | "free" {
  const perch = contact.perch;
  if (!perch) return "free";
  contact.perch = null;
  if (falling) return "released";
  visitor.x = perch.rest.x;
  visitor.y = perch.rest.y;
  visitor.heading = perch.heading;
  visitor.elevation = 0;
  return "cancelled";
}

function updatePhase(contact: PaperContact, paper: MovingPaper | null): PaperContact["phase"] {
  const previous = contact.phase;
  contact.phase = paper?.phase ?? null;
  contact.occluder = null;
  if (previous !== contact.phase) contact.edgeDistance = Infinity;
  return previous;
}

export function followPaper(
  visitor: Visitor,
  contact: PaperContact,
  paper: MovingPaper | null,
  grounded: boolean,
): "riding" | "released" | "cancelled" | "free" {
  const previous = updatePhase(contact, paper);
  if (!paper || paper.phase === "opening") return dismount(visitor, contact, previous === "falling");
  if (grounded && (previous === null || previous === "opening")) {
    contact.perch = perchOnSheet(visitor, paper);
  }
  if (!contact.perch) return "free";
  ride(visitor, contact.perch, paper);
  return "riding";
}

// Clockwise in screen space. Reuse this contour for both proximity and partial occlusion.
function perimeter(paper: MovingPaper): ProjectedPoint[] {
  const { width, height } = paper;
  const outline: ProjectedPoint[] = [];
  for (let step = 0; step < EDGE_STEPS; step++) outline.push(paper.project(width * step / EDGE_STEPS, 0));
  for (let step = 0; step < EDGE_STEPS; step++) outline.push(paper.project(width, height * step / EDGE_STEPS));
  for (let step = EDGE_STEPS; step > 0; step--) outline.push(paper.project(width * step / EDGE_STEPS, height));
  for (let step = EDGE_STEPS; step > 0; step--) outline.push(paper.project(0, height * step / EDGE_STEPS));
  return outline;
}

function closestEdge(visitor: Position, outline: ProjectedPoint[]) {
  let nearest = Infinity;
  let outward = 0;
  let height = 0;
  let inside = false;
  let start = outline[outline.length - 1];
  for (const end of outline) {
    const across = end.x - start.x;
    const down = end.y - start.y;
    const lengthSquared = across * across + down * down;
    const offsetX = visitor.x - start.x;
    const offsetY = visitor.y - start.y;
    const along = lengthSquared ? clamp((offsetX * across + offsetY * down) / lengthSquared, 0, 1) : 0;
    const distance = Math.hypot(offsetX - along * across, offsetY - along * down);
    if (distance < nearest) {
      nearest = distance;
      height = start.z + along * (end.z - start.z);
      outward = Math.atan2(-across, down);
    }
    if ((start.y > visitor.y) !== (end.y > visitor.y) && offsetX < across * offsetY / down) {
      inside = !inside;
    }
    start = end;
  }
  return { distance: inside ? -nearest : nearest, height, outward };
}

export function inspectPaper(
  visitor: Visitor,
  contact: PaperContact,
  paper: MovingPaper,
  seconds: number,
): { action: "probe" | "flee"; heading: number } | null {
  const outline = perimeter(paper);
  const edge = closestEdge(visitor, outline);
  const priorDistance = contact.edgeDistance;
  contact.edgeDistance = edge.distance;
  const overhead = edge.height > visitor.elevation + EDGE_CLEARANCE;
  if (overhead && edge.distance < SHADOW_REACH) contact.occluder = outline;
  if (Math.abs(edge.distance) > INSPECTION_RANGE) return null;

  const closingSpeed = Number.isFinite(priorDistance) ? (priorDistance - edge.distance) / seconds : 0;
  const threatened = edge.distance < PERSONAL_SPACE + Math.max(0, closingSpeed) * REACTION_TIME;
  if (threatened) return { action: "flee", heading: edge.outward };
  return { action: "probe", heading: edge.outward + Math.PI };
}
