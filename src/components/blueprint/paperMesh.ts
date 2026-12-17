import { COIL_PITCH, HOLE_X } from "./notebookLight.ts";
import { progressBetween, type SheetPose } from "./keywayDockMotion.ts";
import type { PaperSurface, SheetBounds, SurfacePoint } from "./paperSurface.ts";

const CELL_WIDTH = 18;
const MAX_COLUMNS = 100;
const HALF_TURN = Math.PI / 2;
const MAX_ROLL = Math.PI * 0.91;
const PIN_REACH = 0.32;
const EDGE_SAMPLES = 6;
const NARROW_MARGIN = 0.42;
const TORN_EDGE = [12, 8, 15, 6, 16, 9];


interface Vertex extends SurfacePoint {
  horizontal: number;
  vertical: number;
}

interface Pin {
  row: number;
  height: number;
  locked: number;
}

function cornerBend(pose: SheetPose, bounds: SheetBounds) {
  const horizontal = -Math.cos(pose.direction);
  const vertical = Math.sin(pose.direction) * (pose.corner === "top" ? 1 : -1);
  const origin = pose.corner === "top" ? 0 : bounds.height;
  const available = Math.min(-horizontal * bounds.width, Math.abs(vertical) * bounds.height);
  const reach = Math.min(available * 0.68, Math.max(0, pose.distance) * 1.16);
  const radius = Math.max(1, reach / (MAX_ROLL + 1.2));
  const tangent = Math.max(0, reach - radius * HALF_TURN);
  return { horizontal, vertical, origin, reach, radius, tangent };
}

export type Bend = ReturnType<typeof cornerBend>;

// Preserve arc length through the roll. Past the curved part the free tip turns back over the print.
function rollVertex(vertex: Vertex, width: number, bend: Bend): void {
  const across = (vertex.horizontal - width) * bend.horizontal;
  const down = (vertex.vertical - bend.origin) * bend.vertical;
  const depth = bend.reach - across - down;
  if (depth <= 0) return;
  const angle = Math.min(MAX_ROLL, depth / bend.radius);
  const tail = depth - angle * bend.radius;
  const inset = depth - bend.radius * Math.sin(angle) - tail * Math.cos(angle);
  vertex.x += inset * bend.horizontal;
  vertex.y += inset * bend.vertical;
  vertex.z += bend.radius * (1 - Math.cos(angle)) + tail * Math.sin(angle);
}

function sheetTransform(pose: SheetPose, height: number) {
  const cosine = Math.cos(pose.rotation);
  const sine = Math.sin(pose.rotation);
  const shiftX = pose.offsetX + height * 0.5 * sine;
  const shiftY = pose.offsetY + height * 0.5 * (1 - cosine);
  return { cosine, sine, shiftX, shiftY };
}

function pinStrength(pin: Pin, pose: SheetPose, height: number): number {
  const position = pose.corner === "top" ? pin.height : height - pin.height;
  const travel = (height + COIL_PITCH) * pose.released;
  return 1 - progressBetween(travel, position, position + COIL_PITCH);
}

function interpolate(first: SurfacePoint, second: SurfacePoint, fraction: number): SurfacePoint {
  return {
    x: first.x + (second.x - first.x) * fraction,
    y: first.y + (second.y - first.y) * fraction,
    z: first.z + (second.z - first.z) * fraction,
  };
}

function makeRows(height: number, scrollTop: number): Pin[] {
  const pins: Pin[] = [];
  const center = COIL_PITCH / 2 - scrollTop % COIL_PITCH;
  const first = center > 0 ? center : center + COIL_PITCH;
  for (let offset = first; offset < height; offset += COIL_PITCH) {
    pins.push({ row: pins.length + 1, height: offset, locked: 1 });
  }
  return pins;
}

function rowVertices(vertical: number, columns: number, pitch: number): Vertex[] {
  return Array.from({ length: columns + 2 }, (_, column) => {
    const horizontal = column === 0 ? 0 : HOLE_X + (column - 1) * pitch;
    return { horizontal, vertical, x: horizontal, y: vertical, z: 0 };
  });
}

/** Material coordinates stay fixed. Each row runs through a real perforation, including after scroll. */
export class PaperMesh implements PaperSurface {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly rows: Vertex[][];
  readonly pins: Pin[];
  private readonly pitch: number;
  phase: PaperSurface["phase"] = "lifting";
  corner: PaperSurface["corner"] = "top";
  progress = 0;
  transform = { cosine: 1, sine: 0, shiftX: 0, shiftY: 0 };

  readonly hasBinding: boolean;

  constructor(bounds: SheetBounds, scrollTop: number, hasBinding = true) {
    this.hasBinding = hasBinding;
    this.left = bounds.left;
    this.top = bounds.top;
    this.width = bounds.width;
    this.height = bounds.height;
    const columns = Math.min(MAX_COLUMNS, Math.max(1, Math.ceil(this.width / CELL_WIDTH)));
    this.pitch = (this.width - HOLE_X) / columns;
    this.pins = makeRows(this.height, scrollTop);
    const levels = [0, ...this.pins.map(pin => pin.height), this.height];
    this.rows = levels.map(level => rowVertices(level, columns, this.pitch));
  }

  update(pose: SheetPose, phase: PaperSurface["phase"], progress: number): Bend {
    this.transform = sheetTransform(pose, this.height);
    this.phase = phase;
    this.corner = pose.corner;
    this.progress = progress;
    const bend = cornerBend(pose, this);
    for (const pin of this.pins) pin.locked = pinStrength(pin, pose, this.height);
    this.rows.forEach((row, index) => {
      const anchor = this.pins[Math.max(0, Math.min(this.pins.length - 1, index - 1))];
      this.bendRow(row, pose, bend, anchor?.locked ?? 0);
    });
    return bend;
  }

  private bendRow(row: Vertex[], pose: SheetPose, bend: Bend, locked: number): void {
    const { cosine, sine, shiftX, shiftY } = this.transform;
    const vertical = row[0].vertical;
    // Solve the fixed-hole constraint in the moving sheet's coordinates. Distribute the
    // correction into the sheet, with zero slope at both the pin and the free boundary.
    const correctionX = (HOLE_X - shiftX) * cosine + (vertical - shiftY) * sine - HOLE_X;
    const correctionY = (vertical - shiftY) * cosine - (HOLE_X - shiftX) * sine - vertical;
    const wave = Math.cos(Math.PI * vertical / this.height);
    for (const vertex of row) {
      const across = (vertex.horizontal - HOLE_X) / (this.width - HOLE_X);
      const weight = locked * (1 - progressBetween(across, 0, PIN_REACH));
      const bendHeight = pose.bow * Math.sin(Math.PI * across) * (1 + 0.34 * wave);
      vertex.x = vertex.horizontal + correctionX * weight;
      vertex.y = vertical + correctionY * weight - bendHeight * 0.23 * Math.sin(Math.PI * vertical / this.height);
      vertex.z = (pose.elevation + bendHeight) * (1 - weight);
      rollVertex(vertex, this.width, bend);
    }
  }

  private sampleRow(row: Vertex[], horizontal: number): SurfacePoint {
    if (horizontal < HOLE_X) return interpolate(row[0], row[1], horizontal / HOLE_X);
    const position = (horizontal - HOLE_X) / this.pitch;
    const column = Math.min(row.length - 2, 1 + Math.floor(position));
    return interpolate(row[column], row[column + 1], position + 1 - column);
  }

  local(horizontal: number, vertical: number): SurfacePoint {
    const first = this.pins[0]?.height ?? this.height;
    const index = 1 + Math.floor((vertical - first) / COIL_PITCH);
    const row = Math.min(this.rows.length - 2, Math.max(0, index));
    const upper = this.rows[row];
    const lower = this.rows[row + 1];
    const fraction = (vertical - upper[0].vertical) / (lower[0].vertical - upper[0].vertical);
    return interpolate(this.sampleRow(upper, horizontal), this.sampleRow(lower, horizontal), fraction);
  }

  project(localX: number, localY: number): SurfacePoint {
    const position = this.local(localX, localY);
    const { cosine, sine, shiftX, shiftY } = this.transform;
    return {
      x: this.left + shiftX + position.x * cosine - position.y * sine,
      y: this.top + shiftY + position.y * cosine + position.x * sine,
      z: position.z,
    };
  }

  outline(): SurfacePoint[] {
    const last = this.rows.length - 1;
    const edge: SurfacePoint[] = this.rows[0].slice();
    for (let index = 1; index < last; index++) {
      const row = this.rows[index];
      edge.push(row[row.length - 1]);
    }
    edge.push(...this.rows[last].slice().reverse());
    for (let index = this.pins.length - 1; index >= 0; index--) {
      const pin = this.pins[index];
      const cut = this.phase === "falling" || this.phase === "lifting" ? 1 - pin.locked : 0;
      if (!cut) {
        edge.push(this.rows[pin.row][0]);
        continue;
      }
      for (let step = 0; step < EDGE_SAMPLES; step++) {
        const vertical = pin.height + (0.5 - step / EDGE_SAMPLES) * COIL_PITCH;
        const margin = this.hasBinding ? 1 : NARROW_MARGIN;
        const tooth = TORN_EDGE[(step + pin.row) % TORN_EDGE.length] * margin;
        edge.push(this.local(tooth * cut, Math.max(0, Math.min(this.height, vertical))));
      }
    }
    return edge;
  }
}

export function foldTip(bend: Bend, mesh: PaperMesh): SurfacePoint[] {
  if (bend.tangent <= 0) return [];
  const tip = { x: mesh.width, y: bend.origin, z: 0, horizontal: mesh.width, vertical: bend.origin };
  rollVertex(tip, mesh.width, bend);
  const arcEnd = bend.radius * HALF_TURN - bend.radius;
  const start = { x: mesh.width + arcEnd * bend.horizontal, y: bend.origin + arcEnd * bend.vertical, z: bend.radius };
  return [
    { ...start, x: start.x + bend.tangent / bend.horizontal },
    tip,
    { ...start, y: start.y + bend.tangent / bend.vertical },
  ];
}
