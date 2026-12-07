export const OPEN_DOCK_MS = 580;
export const CLOSE_FALL_MS = 740;

export interface KeywayFrame {
  x: number;
  y: number;
  rotateDeg: number;
  rotateXDeg: number;
  rotateYDeg: number;
  skewYDeg: number;
  scaleX: number;
  scaleY: number;
  underScale: number;
  shadowAlpha: number;
  borderAlpha: number;
  tearProgress: number;
  crumpleOpacity: number;
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * (3 - 2 * t);
};

const smootherstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/**
 * Smooth Keyway Shear Dock (attach):
 * Incoming sheet glides smoothly in elevated (-16px above coil axles) and tilted,
 * squares up flush at the binding edge, then shears cleanly downward into locked keyway seat.
 */
export const computeKeywayAttachFrame = (
  t: number,
  stageWidth: number,
): KeywayFrame => {
  const p = clamp01(t);
  const w = Math.max(320, stageWidth);

  const glideRem = Math.pow(1 - p, 4.4);
  const x = w * 1.02 * glideRem;

  const dropProgress = smootherstep(0.42, 0.9, p);
  const seatSettle = Math.sin(Math.PI * smoothstep(0.84, 1, p)) * 1.4;
  const y = -16 * (1 - dropProgress) + seatSettle;

  const rotateDeg = 2.2 * Math.pow(1 - p, 3.2);
  const scale = 0.986 + 0.014 * smootherstep(0, 0.78, p);
  const underScale = 1 - 0.015 * smootherstep(0.08, 0.92, p);

  const shadowAlpha = 0.18 * (1 - smoothstep(0.72, 1, p));
  const borderAlpha = 1 - smoothstep(0.78, 1, p);

  return {
    x,
    y,
    rotateDeg,
    rotateXDeg: 0,
    rotateYDeg: 0,
    skewYDeg: 0,
    scaleX: scale,
    scaleY: scale,
    underScale,
    shadowAlpha,
    borderAlpha,
    tearProgress: 0,
    crumpleOpacity: 0,
  };
};

/**
 * Perforation Tear + 3D Paper Crumple + Gravity Fall (detach):
 * Unzips top-to-bottom along the spiral holes with jagged paper teeth, buckles cleanly
 * with faceted crumple shading in 3D, and falls past the bottom edge at full cardstock density.
 */
export const computeKeywayFallFrame = (
  t: number,
  stageHeight: number,
): KeywayFrame => {
  const p = clamp01(t);
  const h = Math.max(480, stageHeight);

  const rip = smootherstep(0, 0.3, p);
  const tearProgress = smootherstep(0.03, 0.34, p);
  const fallRaw = clamp01((p - 0.22) / 0.78);

  const x = 16 * rip + 165 * Math.pow(fallRaw, 1.32);
  const y = -10 * rip + (h + 300) * Math.pow(fallRaw, 2.12);
  const rotateDeg = 2.2 * rip + 17.5 * Math.pow(fallRaw, 1.38);

  const rotateXDeg = 16 * Math.sin(Math.PI * Math.min(1, fallRaw * 1.08));
  const rotateYDeg = -17 * smootherstep(0, 0.72, fallRaw);
  const skewYDeg = 2.2 * Math.sin(Math.PI * Math.min(1, p * 1.25));
  const scaleX = 1 - 0.055 * smootherstep(0.15, 0.85, p);
  const scaleY = 1 - 0.025 * smootherstep(0.2, 0.9, p);

  const crumpleOpacity = smootherstep(0.14, 0.56, p);
  const underScale = 0.985 + 0.015 * smootherstep(0.18, 0.85, p);

  const shadowAlpha = 0.22 * smoothstep(0, 0.22, p);
  const borderAlpha = 0;

  return {
    x,
    y,
    rotateDeg,
    rotateXDeg,
    rotateYDeg,
    skewYDeg,
    scaleX,
    scaleY,
    underScale,
    shadowAlpha,
    borderAlpha,
    tearProgress,
    crumpleOpacity,
  };
};
