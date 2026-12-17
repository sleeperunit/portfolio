export const DAYLIGHT = { x: -0.48, y: -0.56, z: 0.67 } as const;
export const COIL_PITCH = 28;
export const HOLE_X = 10.5;

export function shadowOffset(elevation: number): { x: number; y: number } {
  return {
    x: (-DAYLIGHT.x * elevation) / DAYLIGHT.z,
    y: (-DAYLIGHT.y * elevation) / DAYLIGHT.z,
  };
}

const projection = shadowOffset(1);
const TILE_SIDE = 192;
const TOOTH_HEIGHT = 0.36;
const FIBRE_COUNT = 850;
const MIN_FIBRE_LENGTH = 3;
const FIBRE_LENGTH_RANGE = 10;
const HIGHLIGHT = { channels: [255, 255, 251], alpha: 148 };
const SHADE = { channels: [86, 65, 46], alpha: 16 };
const EDGE_LENGTH = 379;
const EDGE_WIDTH = 4;

function paperNoise(): () => number {
  const multiplier = 16807;
  const modulus = 2147483647;
  let seed = 29173;
  return () => {
    seed = (seed * multiplier) % modulus;
    return seed / modulus;
  };
}

function tileIndex(column: number, row: number): number {
  const wrappedRow = (row + TILE_SIDE) % TILE_SIDE;
  return wrappedRow * TILE_SIDE + ((column + TILE_SIDE) % TILE_SIDE);
}

function addFibre(relief: Float32Array, noise: () => number): void {
  const startColumn = noise() * TILE_SIDE;
  const startRow = noise() * TILE_SIDE;
  const angle = noise() * Math.PI;
  const stepColumn = Math.cos(angle);
  const stepRow = Math.sin(angle);
  const length = MIN_FIBRE_LENGTH + noise() * FIBRE_LENGTH_RANGE;
  const height = noise();
  for (let step = 0; step < length; step++) {
    const column = Math.round(startColumn + step * stepColumn);
    const row = Math.round(startRow + step * stepRow);
    relief[tileIndex(column, row)] += height * Math.sin(Math.PI * step / length);
  }
}

function paintFibres(context: CanvasRenderingContext2D, noise: () => number): void {
  const pixels = context.createImageData(TILE_SIDE, TILE_SIDE);
  const relief = Float32Array.from({ length: TILE_SIDE ** 2 }, () => noise() * TOOTH_HEIGHT);
  for (let strand = 0; strand < FIBRE_COUNT; strand++) addFibre(relief, noise);

  // The slope along the light ray picks out opposite flanks of each ridge.
  for (let pixel = 0; pixel < relief.length; pixel++) {
    const column = pixel % TILE_SIDE;
    const row = Math.floor(pixel / TILE_SIDE);
    const riseAcross = relief[tileIndex(column + 1, row)] - relief[tileIndex(column - 1, row)];
    const riseDown = relief[tileIndex(column, row + 1)] - relief[tileIndex(column, row - 1)];
    const slope = riseAcross * projection.x + riseDown * projection.y;
    const tint = slope > 0 ? HIGHLIGHT : SHADE;
    const channel = pixel * 4;
    pixels.data.set(tint.channels, channel);
    pixels.data[channel + 3] = Math.min(1, Math.abs(slope)) * tint.alpha;
  }
  context.putImageData(pixels, 0, 0);
}

function paintCutEdge(context: CanvasRenderingContext2D, noise: () => number): void {
  const meanDepth = 2.2;
  const waviness = 0.45;
  const roughness = 0.85;
  const waves = 5;
  const rimWidth = 0.8;
  for (let along = 0; along < EDGE_LENGTH; along++) {
    const phase = (along / EDGE_LENGTH) * Math.PI * 2 * waves;
    const depth = meanDepth + waviness * Math.sin(phase) + roughness * (noise() - 0.5);
    const lip = EDGE_WIDTH - depth;
    context.fillStyle = "rgba(63, 45, 26, 0.18)";
    context.fillRect(lip, along, depth, 1);
    context.fillStyle = "rgba(255, 253, 243, 0.72)";
    context.fillRect(lip + rimWidth, along, rimWidth, 1);
  }
}

function installPaperStock(style: CSSStyleDeclaration): void {
  style.setProperty("--bp-shadow-x", String(projection.x));
  style.setProperty("--bp-shadow-y", String(projection.y));
  style.setProperty("--bp-daylight-angle", `${Math.atan2(projection.x, -projection.y)}rad`);

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;

  // Cache only the three small rasters on the root, independent of page size and scroll.
  const noise = paperNoise();
  canvas.width = canvas.height = TILE_SIDE;
  paintFibres(context, noise);
  style.setProperty("--bp-paper-fibres", `url("${canvas.toDataURL()}")`);

  canvas.width = EDGE_WIDTH;
  canvas.height = EDGE_LENGTH;
  paintCutEdge(context, noise);
  style.setProperty("--bp-paper-edge-right", `url("${canvas.toDataURL()}")`);

  canvas.width = EDGE_LENGTH;
  canvas.height = EDGE_WIDTH;
  context.setTransform(0, 1, 1, 0, 0, 0);
  paintCutEdge(context, noise);
  style.setProperty("--bp-paper-edge-bottom", `url("${canvas.toDataURL()}")`);
}

if (typeof document !== "undefined") installPaperStock(document.documentElement.style);
