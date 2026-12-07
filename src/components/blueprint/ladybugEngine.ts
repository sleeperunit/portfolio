import { computeKeywayFallFrame } from "./keywayDockMotion";

export interface PointerState {
  x: number;
  y: number;
}

export interface LegConfig {
  sx: number;
  sy: number;
  rx: number;
  ry: number;
  l1: number;
  l2: number;
  lateralSweep: number;
  tripod: 0 | 1;
  phaseOffset: number;
}

export interface LegState {
  config: LegConfig;
  footX: number;
  footY: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  stepping: boolean;
  stepT: number;
  stepZ: number;
  lastCycle: number;
}

export type EthologyMode =
  | "forage"
  | "pause_probe"
  | "scurry"
  | "falling_with_page"
  | "offscreen";
export type ExitEdge = 0 | 1 | 2 | 3;

export interface PageTearDetail {
  left: number;
  top: number;
  width: number;
  height: number;
  durationMs: number;
}

interface PageFallState {
  originX: number;
  originY: number;
  relX: number;
  relY: number;
  baseHeading: number;
  stageHeight: number;
  elapsedMs: number;
  durationMs: number;
}

export interface LadybugSim {
  x: number;
  y: number;
  v: number;
  heading: number;
  targetHeading: number;
  omega: number;
  mode: EthologyMode;
  modeTimer: number;
  offscreenTimer: number;
  offscreenGrace: number;
  lastExitEdge: ExitEdge | null;
  pageFall: PageFallState | null;
  scurryTimer: number;
  wanderTimer: number;
  wanderDelta: number;
  targetSpeed: number;
  strideClock: number;
  lift: number;
  roll: number;
  leftAnt: number;
  leftAntVel: number;
  rightAnt: number;
  rightAntVel: number;
  probePhase: number;
  legs: LegState[];
}

interface SpotSpec {
  u: number;
  v: number;
  r: number;
}

const KEY_LIGHT_X = -0.48;
const KEY_LIGHT_Y = -0.56;
const KEY_LIGHT_Z = 0.67;

const STRIDE_LEN = 6.8;
const SWING_WINDOW = 0.42;
const COXA_Z = 2.4;

// Compact Coccinella limb geometry (+X = forward, +Y = right wing)
// Rear-to-front metachronal tripod wave: Tripod A (L3->R2->L1), Tripod B (R3->L2->R1)
const LEG_CONFIGS: ReadonlyArray<LegConfig> = [
  { sx: 4.4, sy: -2.5, rx: 8.4, ry: -5.8, l1: 3.8, l2: 4.3, lateralSweep: 0.55, tripod: 0, phaseOffset: 0.06 },
  { sx: 4.4, sy: 2.5, rx: 8.4, ry: 5.8, l1: 3.8, l2: 4.3, lateralSweep: 0.55, tripod: 1, phaseOffset: 0.56 },
  { sx: 0.6, sy: -3.8, rx: 1.1, ry: -8.8, l1: 4.1, l2: 4.6, lateralSweep: 0.05, tripod: 1, phaseOffset: 0.53 },
  { sx: 0.6, sy: 3.8, rx: 1.1, ry: 8.8, l1: 4.1, l2: 4.6, lateralSweep: 0.05, tripod: 0, phaseOffset: 0.03 },
  { sx: -3.0, sy: -3.5, rx: -6.8, ry: -8.2, l1: 4.4, l2: 5.0, lateralSweep: -0.6, tripod: 0, phaseOffset: 0.0 },
  { sx: -3.0, sy: 3.5, rx: -6.8, ry: 8.2, l1: 4.4, l2: 5.0, lateralSweep: -0.6, tripod: 1, phaseOffset: 0.5 },
];

// Classic 7-spot Coccinella septempunctata layout normalized on 3D hemisphere
const SEVEN_SPOTS: ReadonlyArray<SpotSpec> = [
  { u: 0.48, v: 0.0, r: 1.72 },
  { u: 0.22, v: -0.56, r: 1.45 },
  { u: -0.34, v: -0.46, r: 1.75 },
  { u: -0.68, v: -0.25, r: 1.12 },
  { u: 0.22, v: 0.56, r: 1.45 },
  { u: -0.34, v: 0.46, r: 1.75 },
  { u: -0.68, v: 0.25, r: 1.12 },
];

export function normalizeAngle(rad: number): number {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function minimumJerk(u: number): number {
  const t = clamp(u, 0, 1);
  return t * t * t * (10 + t * (-15 + 6 * t));
}

function pickVariedPauseDuration(): number {
  const r = Math.random();
  if (r < 0.35) return 0.25 + Math.random() * 0.5;
  if (r < 0.75) return 1.3 + Math.random() * 2.1;
  return 4.8 + Math.random() * 4.7;
}

function pickVariedWalkDuration(): number {
  const r = Math.random();
  if (r < 0.25) return 1.1 + Math.random() * 1.1;
  if (r < 0.75) return 2.6 + Math.random() * 2.6;
  return 5.5 + Math.random() * 3.0;
}

function pickRandomReentryDelay(): number {
  const r = Math.random();
  if (r < 0.3) return 2.5 + Math.random() * 2.5;
  if (r < 0.75) return 5.5 + Math.random() * 4.5;
  return 10.5 + Math.random() * 5.5;
}

function localToWorld(
  sim: Pick<LadybugSim, "x" | "y" | "heading">,
  lx: number,
  ly: number,
): [number, number] {
  const cos = Math.cos(sim.heading);
  const sin = Math.sin(sim.heading);
  return [sim.x + lx * cos - ly * sin, sim.y + lx * sin + ly * cos];
}

function createLegsAtPose(x: number, y: number, heading: number): LegState[] {
  const pose = { x, y, heading };
  return LEG_CONFIGS.map((config) => {
    const [fx, fy] = localToWorld(pose, config.rx, config.ry);
    return {
      config,
      footX: fx,
      footY: fy,
      startX: fx,
      startY: fy,
      targetX: fx,
      targetY: fy,
      stepping: false,
      stepT: 0,
      stepZ: 0,
      lastCycle: -1,
    };
  });
}

export function createLadybug(
  x: number,
  y: number,
  heading: number,
): LadybugSim {
  return {
    x,
    y,
    v: 44,
    heading,
    targetHeading: heading,
    omega: 0,
    mode: "forage",
    modeTimer: pickVariedWalkDuration(),
    offscreenTimer: 0,
    offscreenGrace: 0,
    lastExitEdge: null,
    pageFall: null,
    scurryTimer: 0,
    wanderTimer: 1.1,
    wanderDelta: 0.25,
    targetSpeed: 46,
    strideClock: 0,
    lift: 0,
    roll: 0,
    leftAnt: 0,
    leftAntVel: 0,
    rightAnt: 0,
    rightAntVel: 0,
    probePhase: 0,
    legs: createLegsAtPose(x, y, heading),
  };
}

export function applyPaperScroll(sim: LadybugSim, deltaY: number): void {
  if (
    sim.mode === "offscreen" ||
    sim.mode === "falling_with_page" ||
    deltaY === 0
  ) {
    return;
  }
  sim.y += deltaY;
  for (const leg of sim.legs) {
    leg.footY += deltaY;
    leg.startY += deltaY;
    leg.targetY += deltaY;
  }
}

export function startPageTearFall(
  sim: LadybugSim,
  detail: PageTearDetail,
): void {
  if (sim.mode === "offscreen" || sim.mode === "falling_with_page") {
    return;
  }

  const onPage =
    sim.x >= detail.left - 8 &&
    sim.x <= detail.left + detail.width + 8 &&
    sim.y >= detail.top - 8 &&
    sim.y <= detail.top + detail.height + 8;
  if (!onPage) {
    return;
  }

  const originX = detail.left + 14;
  const originY = detail.top + detail.height * 0.2;

  sim.mode = "falling_with_page";
  sim.v = 0;
  sim.targetSpeed = 0;
  sim.omega = 0;
  sim.offscreenGrace = 0;
  sim.pageFall = {
    originX,
    originY,
    relX: sim.x - originX,
    relY: sim.y - originY,
    baseHeading: sim.heading,
    stageHeight: detail.height,
    elapsedMs: 0,
    durationMs: Math.max(120, detail.durationMs),
  };
}

function spawnAtReturnEdge(sim: LadybugSim, w: number, h: number): void {
  const edge = Math.floor(Math.random() * 4) as ExitEdge;

  const spawnOut = 22;
  const padX = Math.min(84, w * 0.16);
  const padY = Math.min(84, h * 0.16);

  if (edge === 0) {
    sim.x = -spawnOut;
    sim.y = padY + Math.random() * Math.max(40, h - padY * 2);
    sim.heading = (Math.random() - 0.5) * 1.0;
  } else if (edge === 1) {
    sim.x = w + spawnOut;
    sim.y = padY + Math.random() * Math.max(40, h - padY * 2);
    sim.heading = normalizeAngle(Math.PI + (Math.random() - 0.5) * 1.0);
  } else if (edge === 2) {
    sim.x = padX + Math.random() * Math.max(40, w - padX * 2);
    sim.y = -spawnOut;
    sim.heading = Math.PI * 0.5 + (Math.random() - 0.5) * 1.0;
  } else {
    sim.x = padX + Math.random() * Math.max(40, w - padX * 2);
    sim.y = h + spawnOut;
    sim.heading = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.0;
  }

  sim.targetHeading = sim.heading;
  sim.omega = 0;
  sim.mode = "forage";
  sim.modeTimer = pickVariedWalkDuration();
  sim.offscreenGrace = 0;
  sim.lastExitEdge = null;
  sim.pageFall = null;
  sim.targetSpeed = 42 + Math.random() * 18;
  sim.v = sim.targetSpeed * 0.85;
  sim.scurryTimer = 0;
  sim.strideClock = 0;
  sim.legs = createLegsAtPose(sim.x, sim.y, sim.heading);
}

function beginLegStep(leg: LegState, sim: LadybugSim, cycleIdx: number): void {
  const leadDist = clamp(sim.v * 0.11, 0.8, 3.6);
  const predPose = {
    x: sim.x + Math.cos(sim.heading) * leadDist,
    y: sim.y + Math.sin(sim.heading) * leadDist,
    heading: normalizeAngle(sim.heading + sim.omega * 0.12),
  };
  const [tx, ty] = localToWorld(predPose, leg.config.rx, leg.config.ry);
  leg.stepping = true;
  leg.stepT = 0;
  leg.lastCycle = cycleIdx;
  leg.startX = leg.footX;
  leg.startY = leg.footY;
  leg.targetX = tx;
  leg.targetY = ty;
  leg.stepZ = 0;
}

function stepLegs(sim: LadybugSim, dt: number): void {
  const arcRate = (sim.v + Math.abs(sim.omega) * 7.5) * dt / STRIDE_LEN;
  sim.strideClock += arcRate;

  const isMoving = sim.v + Math.abs(sim.omega) * 7.5 > 2.0;
  const swingAdvance = Math.max(dt / 0.12, arcRate / SWING_WINDOW);

  let activeLifts = 0;
  let rollSupportSum = 0;
  let plantedCount = 0;

  for (const leg of sim.legs) {
    if (!leg.stepping && isMoving) {
      const shifted = sim.strideClock - leg.config.phaseOffset;
      const cycleIdx = Math.floor(shifted);
      const localPhase = shifted - cycleIdx;
      const [idealX, idealY] = localToWorld(sim, leg.config.rx, leg.config.ry);
      const err = Math.hypot(leg.footX - idealX, leg.footY - idealY);

      const inSwingWindow =
        localPhase >= 0 && localPhase < SWING_WINDOW && cycleIdx > leg.lastCycle && err > 0.35;
      const emergencyCatchUp = err > 5.8;

      if (inSwingWindow || emergencyCatchUp) {
        beginLegStep(leg, sim, cycleIdx);
      }
    }

    if (leg.stepping) {
      leg.stepT += swingAdvance;
      if (leg.stepT >= 1) {
        leg.stepT = 0;
        leg.stepping = false;
        leg.stepZ = 0;
        leg.footX = leg.targetX;
        leg.footY = leg.targetY;
      } else {
        const s = minimumJerk(leg.stepT);
        leg.footX = lerp(leg.startX, leg.targetX, s);
        leg.footY = lerp(leg.startY, leg.targetY, s);
        leg.stepZ = Math.sin(Math.PI * leg.stepT) * 2.0;
        activeLifts += 1;
      }
    }

    if (!leg.stepping) {
      rollSupportSum += Math.sign(leg.config.sy);
      plantedCount += 1;
    }
  }

  const targetLift = activeLifts > 0 ? 0.45 : 0;
  sim.lift += (targetLift - sim.lift) * Math.min(1, dt * 16);

  const tripodRollBias = plantedCount > 0 ? (rollSupportSum / plantedCount) * 0.06 : 0;
  const targetRoll = clamp(sim.omega * 0.035 + tripodRollBias, -0.16, 0.16);
  sim.roll += (targetRoll - sim.roll) * Math.min(1, dt * 14);
}

function resolveExitEdge(
  x: number,
  y: number,
  width: number,
  height: number,
  offMargin: number,
): ExitEdge | null {
  if (x < -offMargin) return 0;
  if (x > width + offMargin) return 1;
  if (y < -offMargin) return 2;
  if (y > height + offMargin) return 3;
  return null;
}

export function stepLadybug(
  sim: LadybugSim,
  dt: number,
  width: number,
  height: number,
  pointer: PointerState,
): void {
  if (sim.mode === "falling_with_page") {
    const pf = sim.pageFall;
    if (!pf) {
      sim.mode = "offscreen";
      sim.offscreenTimer = pickRandomReentryDelay();
      return;
    }

    pf.elapsedMs += dt * 1000;
    const p = clamp(pf.elapsedMs / pf.durationMs, 0, 1);
    const frame = computeKeywayFallFrame(p, pf.stageHeight);

    const rotRad = (frame.rotateDeg * Math.PI) / 180;
    const skewRad = (frame.skewYDeg * Math.PI) / 180;
    const scaleXCos = Math.cos((frame.rotateYDeg * Math.PI) / 180);
    const scaleYCos = Math.cos((frame.rotateXDeg * Math.PI) / 180);

    const sx = pf.relX * frame.scaleX;
    const sy = pf.relY * frame.scaleY;
    const kx = sx;
    const ky = sy + sx * Math.tan(skewRad);
    const cosR = Math.cos(rotRad);
    const sinR = Math.sin(rotRad);
    const rx = (kx * cosR - ky * sinR) * scaleXCos;
    const ry = (kx * sinR + ky * cosR) * scaleYCos;

    sim.x = pf.originX + frame.x + rx;
    sim.y = pf.originY + frame.y + ry;
    sim.heading = normalizeAngle(pf.baseHeading + rotRad);

    const flutterPhase = pf.elapsedMs * 0.042;
    sim.leftAnt = Math.sin(flutterPhase) * 0.28;
    sim.rightAnt = -Math.sin(flutterPhase + 0.7) * 0.28;
    sim.roll = Math.sin(flutterPhase * 0.5) * 0.1;
    sim.lift = Math.sin(flutterPhase * 0.65) * 0.25 + 0.35;

    for (let i = 0; i < sim.legs.length; i += 1) {
      const leg = sim.legs[i];
      const flutter = Math.sin(flutterPhase + i * 1.15);
      const [fx, fy] = localToWorld(
        sim,
        leg.config.rx + flutter * 0.65,
        leg.config.ry + flutter * 0.45,
      );
      leg.footX = fx;
      leg.footY = fy;
      leg.startX = fx;
      leg.startY = fy;
      leg.targetX = fx;
      leg.targetY = fy;
      leg.stepZ = Math.max(0, flutter) * 1.15;
    }

    if (p >= 1) {
      sim.mode = "offscreen";
      sim.pageFall = null;
      sim.offscreenGrace = 0;
      sim.lastExitEdge = 3;
      sim.offscreenTimer = pickRandomReentryDelay();
    }
    return;
  }

  if (sim.mode === "offscreen") {
    sim.offscreenTimer -= dt;
    if (sim.offscreenTimer <= 0) {
      spawnAtReturnEdge(sim, width, height);
    }
    return;
  }

  const offMargin = 42;
  const exitEdge = resolveExitEdge(sim.x, sim.y, width, height, offMargin);

  // Passive cursor scurry reaction when onscreen
  if (exitEdge === null) {
    sim.offscreenGrace = 0;
    const dxCur = sim.x - pointer.x;
    const dyCur = sim.y - pointer.y;
    const distCur = Math.hypot(dxCur, dyCur);
    if (distCur < 48 && distCur > 0.5) {
      sim.mode = "scurry";
      sim.scurryTimer = 0.75;
      sim.targetHeading = Math.atan2(dyCur, dxCur);
      sim.targetSpeed = 108;
    }
  }

  if (sim.mode === "scurry") {
    sim.scurryTimer -= dt;
    if (sim.scurryTimer <= 0) {
      sim.mode = "forage";
      sim.modeTimer = pickVariedWalkDuration();
      sim.targetSpeed = 42 + Math.random() * 18;
    }
  } else {
    sim.modeTimer -= dt;
    if (sim.modeTimer <= 0) {
      if (sim.mode === "forage") {
        sim.mode = "pause_probe";
        sim.modeTimer = pickVariedPauseDuration();
        sim.targetSpeed = 0;
      } else {
        sim.mode = "forage";
        sim.modeTimer = pickVariedWalkDuration();
        sim.targetSpeed = 42 + Math.random() * 18;
        sim.targetHeading = normalizeAngle(
          sim.heading + (Math.random() - 0.5) * 1.3,
        );
      }
    }
  }

  if (sim.mode === "forage") {
    sim.wanderTimer -= dt;
    if (sim.wanderTimer <= 0) {
      sim.wanderTimer = 0.6 + Math.random() * 1.1;
      sim.wanderDelta = (Math.random() - 0.5) * 0.95;
    }
    sim.targetHeading = normalizeAngle(sim.targetHeading + sim.wanderDelta * dt);
  } else if (sim.mode === "pause_probe") {
    sim.probePhase += dt * 7.5;
    sim.targetHeading = normalizeAngle(
      sim.targetHeading + Math.sin(sim.probePhase * 0.45) * 0.16 * dt,
    );
  }

  // Rotational spring-damper steering
  const headingDiff = normalizeAngle(sim.targetHeading - sim.heading);
  const turnGain = sim.mode === "scurry" ? 28 : 16;
  const turnDamping = 7.5;
  const angAcc = headingDiff * turnGain - sim.omega * turnDamping;
  sim.omega += angAcc * dt;
  sim.heading = normalizeAngle(sim.heading + sim.omega * dt);

  // Cornering slow-down & propulsion drag
  const turnPenalty = Math.max(0.55, 1 - Math.abs(sim.omega) * 0.14);
  const desiredV = sim.targetSpeed * turnPenalty;
  const accelRate = sim.v < desiredV ? 8 : 11;
  sim.v += (desiredV - sim.v) * Math.min(1, dt * accelRate);

  sim.x += Math.cos(sim.heading) * sim.v * dt;
  sim.y += Math.sin(sim.heading) * sim.v * dt;

  // Scroll-safe offscreen detection & return lifecycle
  const postExitEdge = resolveExitEdge(sim.x, sim.y, width, height, offMargin);
  if (postExitEdge !== null) {
    sim.lastExitEdge = postExitEdge;
    if (postExitEdge === 2 || postExitEdge === 3) {
      if (sim.offscreenGrace <= 0) {
        sim.offscreenGrace = 0.85;
      }
      sim.offscreenGrace -= dt;
      if (sim.offscreenGrace <= 0) {
        sim.mode = "offscreen";
        sim.offscreenGrace = 0;
        sim.offscreenTimer = pickRandomReentryDelay();
        return;
      }
    } else {
      sim.mode = "offscreen";
      sim.offscreenGrace = 0;
      sim.offscreenTimer = pickRandomReentryDelay();
      return;
    }
  } else {
    sim.offscreenGrace = 0;
  }

  // Spring-damper antennae dynamics
  const probeOsc =
    sim.mode === "pause_probe" ? Math.sin(sim.probePhase) * 0.24 : 0;
  const antStiff = 85;
  const antDamp = 9;
  const leftTarget = clamp(-sim.omega * 0.12 + probeOsc, -0.45, 0.45);
  const rightTarget = clamp(-sim.omega * 0.12 - probeOsc * 0.8, -0.45, 0.45);
  sim.leftAntVel += ((leftTarget - sim.leftAnt) * antStiff - sim.leftAntVel * antDamp) * dt;
  sim.rightAntVel += ((rightTarget - sim.rightAnt) * antStiff - sim.rightAntVel * antDamp) * dt;
  sim.leftAnt += sim.leftAntVel * dt;
  sim.rightAnt += sim.rightAntVel * dt;

  stepLegs(sim, dt);
}

interface Joint3D {
  x: number;
  y: number;
  z: number;
}

function solveLeg3DIK(
  sx: number,
  sy: number,
  sz: number,
  fx: number,
  fy: number,
  fz: number,
  l1: number,
  l2: number,
  heading: number,
  lateralSweep: number,
): Joint3D {
  const dx = fx - sx;
  const dy = fy - sy;
  const r = Math.hypot(dx, dy);
  const dz = fz - sz;
  const dist3D = Math.hypot(r, dz);
  const minDist = Math.abs(l1 - l2) + 0.05;
  const maxDist = l1 + l2 - 0.05;
  const dc = clamp(dist3D, minDist, maxDist);

  const rSafe = Math.max(0.05, r);
  const pitch = Math.atan2(dz, rSafe);
  const cosAlpha = clamp((l1 * l1 + dc * dc - l2 * l2) / (2 * l1 * dc), -1, 1);
  const alpha = Math.acos(cosAlpha);

  const theta = pitch + alpha;
  const rKnee = l1 * Math.cos(theta);
  const zKnee = sz + l1 * Math.sin(theta);

  const ux = dx / rSafe;
  const uy = dy / rSafe;
  const fwdX = Math.cos(heading);
  const fwdY = Math.sin(heading);

  return {
    x: sx + ux * rKnee + fwdX * lateralSweep * 0.85,
    y: sy + uy * rKnee + fwdY * lateralSweep * 0.85,
    z: zKnee,
  };
}

function projectScreen(x: number, y: number, z: number): [number, number] {
  return [x, y - z * 0.45];
}

function projectShadow(x: number, y: number, z: number): [number, number] {
  return [x - KEY_LIGHT_X * z * 1.15, y - KEY_LIGHT_Y * z * 1.15];
}

function renderArticulatedLegs(
  ctx: CanvasRenderingContext2D,
  sim: LadybugSim,
): void {
  const cosFwd = Math.cos(sim.heading);
  const sinFwd = Math.sin(sim.heading);
  const coxaZ = COXA_Z + sim.lift * 0.6;

  for (const leg of sim.legs) {
    const [wsx, wsy] = localToWorld(sim, leg.config.sx, leg.config.sy);
    const sz = coxaZ + Math.sign(leg.config.sy) * sim.roll * 1.6;
    const fx = leg.footX;
    const fy = leg.footY;
    const fz = leg.stepZ;

    const knee = solveLeg3DIK(
      wsx,
      wsy,
      sz,
      fx,
      fy,
      fz,
      leg.config.l1,
      leg.config.l2,
      sim.heading,
      leg.config.lateralSweep,
    );

    const [sProjX, sProjY] = projectScreen(wsx, wsy, sz);
    const [kProjX, kProjY] = projectScreen(knee.x, knee.y, knee.z);
    const [fProjX, fProjY] = projectScreen(fx, fy, fz);

    const [sShX, sShY] = projectShadow(wsx, wsy, sz);
    const [kShX, kShY] = projectShadow(knee.x, knee.y, knee.z);
    const [fShX, fShY] = projectShadow(fx, fy, fz);

    ctx.strokeStyle = "rgba(14, 14, 13, 0.128)";
    ctx.lineWidth = 1.15;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(sShX, sShY);
    ctx.lineTo(kShX, kShY);
    ctx.lineTo(fShX, fShY);
    ctx.stroke();

    if (fz < 0.25) {
      ctx.fillStyle = "rgba(14, 14, 13, 0.16)";
      ctx.beginPath();
      ctx.arc(fx, fy, 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = "#0E0E0D";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(sProjX, sProjY);
    ctx.lineTo(kProjX, kProjY);
    ctx.stroke();

    ctx.strokeStyle = "rgba(244, 239, 230, 0.34)";
    ctx.lineWidth = 0.52;
    ctx.beginPath();
    ctx.moveTo(sProjX, sProjY - 0.2);
    ctx.lineTo(kProjX, kProjY - 0.2);
    ctx.stroke();

    ctx.fillStyle = "#1F1E1C";
    ctx.beginPath();
    ctx.arc(kProjX, kProjY, 0.65, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#0E0E0D";
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(kProjX, kProjY);
    ctx.lineTo(fProjX, fProjY);
    ctx.stroke();

    ctx.strokeStyle = "rgba(244, 239, 230, 0.28)";
    ctx.lineWidth = 0.42;
    ctx.beginPath();
    ctx.moveTo(kProjX, kProjY - 0.15);
    ctx.lineTo(fProjX, fProjY - 0.15);
    ctx.stroke();

    const tibAngle = Math.atan2(fProjY - kProjY, fProjX - kProjX);
    ctx.strokeStyle = "#1D1D1B";
    ctx.lineWidth = 0.62;
    ctx.beginPath();
    ctx.moveTo(fProjX, fProjY);
    ctx.lineTo(fProjX + Math.cos(tibAngle + 0.42) * 1.1, fProjY + Math.sin(tibAngle + 0.42) * 1.1);
    ctx.moveTo(fProjX, fProjY);
    ctx.lineTo(fProjX + Math.cos(tibAngle - 0.35) * 1.0, fProjY + Math.sin(tibAngle - 0.35) * 1.0);
    ctx.stroke();

    ctx.fillStyle = "rgba(244, 239, 230, 0.42)";
    ctx.beginPath();
    ctx.arc(fProjX + cosFwd * 0.15, fProjY + sinFwd * 0.15, 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
}

function traceElytraPath(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath();
  ctx.moveTo(4.6, -5.8);
  ctx.bezierCurveTo(2.4, -8.5, -4.8, -8.6, -8.8, -4.8);
  ctx.bezierCurveTo(-11.2, -2.5, -11.2, 2.5, -8.8, 4.8);
  ctx.bezierCurveTo(-4.8, 8.6, 2.4, 8.5, 4.6, 5.8);
  ctx.bezierCurveTo(5.6, 3.2, 5.6, -3.2, 4.6, -5.8);
  ctx.closePath();
}

function tracePronotumPath(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath();
  ctx.moveTo(4.4, -5.6);
  ctx.bezierCurveTo(7.4, -5.0, 8.8, -2.8, 8.9, 0);
  ctx.bezierCurveTo(8.8, 2.8, 7.4, 5.0, 4.4, 5.6);
  ctx.bezierCurveTo(5.3, 2.5, 5.3, -2.5, 4.4, -5.6);
  ctx.closePath();
}

export function renderLadybug(ctx: CanvasRenderingContext2D, sim: LadybugSim): void {
  if (sim.mode === "offscreen") return;

  ctx.save();
  ctx.translate(
    sim.x - KEY_LIGHT_X * (2.6 + sim.lift),
    sim.y - KEY_LIGHT_Y * (2.6 + sim.lift),
  );
  ctx.rotate(sim.heading);
  ctx.fillStyle = "rgba(14, 14, 13, 0.176)";
  ctx.beginPath();
  ctx.ellipse(-1.4, 0, 10.6 + sim.lift * 0.4, 8.1 + sim.lift * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  renderArticulatedLegs(ctx, sim);

  const cosNeg = Math.cos(-sim.heading);
  const sinNeg = Math.sin(-sim.heading);
  const lxLocal = KEY_LIGHT_X * cosNeg - KEY_LIGHT_Y * sinNeg;
  const lyLocal = KEY_LIGHT_X * sinNeg + KEY_LIGHT_Y * cosNeg;

  ctx.save();
  ctx.translate(sim.x, sim.y - (COXA_Z * 0.35 + sim.lift * 0.9));
  ctx.rotate(sim.heading);

  const drawAntenna = (side: -1 | 1, flex: number) => {
    ctx.save();
    ctx.translate(9.3, side * 1.9);
    ctx.rotate(flex);

    ctx.strokeStyle = "#0E0E0D";
    ctx.lineWidth = 0.78;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(1.7, side * 1.2, 2.7, side * 2.1);
    ctx.stroke();

    ctx.strokeStyle = "rgba(244, 239, 230, 0.35)";
    ctx.lineWidth = 0.38;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(1.7, side * 1.1, 2.6, side * 2.0);
    ctx.stroke();

    ctx.fillStyle = "#0E0E0D";
    ctx.beginPath();
    ctx.arc(2.75, side * 2.15, 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawAntenna(-1, sim.leftAnt);
  drawAntenna(1, sim.rightAnt);

  ctx.fillStyle = "#0E0E0D";
  ctx.beginPath();
  ctx.ellipse(8.8, 0, 1.9, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(244, 239, 230, 0.25)";
  ctx.lineWidth = 0.45;
  ctx.stroke();

  ctx.fillStyle = "#D94E1F";
  ctx.beginPath();
  ctx.arc(9.4, -2.0, 0.5, 0, Math.PI * 2);
  ctx.arc(9.4, 2.0, 0.5, 0, Math.PI * 2);
  ctx.fill();

  tracePronotumPath(ctx);
  const proGrad = ctx.createRadialGradient(
    6.6 + lxLocal * 1.6,
    lyLocal * 1.6,
    0.5,
    6.4,
    0,
    5.4,
  );
  proGrad.addColorStop(0, "#2E2C29");
  proGrad.addColorStop(1, "#0E0E0D");
  ctx.fillStyle = proGrad;
  ctx.fill();
  ctx.strokeStyle = "rgba(244, 239, 230, 0.22)";
  ctx.lineWidth = 0.5;
  ctx.stroke();

  ctx.fillStyle = "#D94E1F";
  ctx.beginPath();
  ctx.ellipse(6.5, -3.3, 1.05, 0.85, -0.35, 0, Math.PI * 2);
  ctx.ellipse(6.5, 3.3, 1.05, 0.85, 0.35, 0, Math.PI * 2);
  ctx.fill();

  traceElytraPath(ctx);
  const domeCx = -2.4;
  const domeCy = sim.roll * 4.5;
  const lightSpotX = domeCx + lxLocal * 4.1;
  const lightSpotY = domeCy + lyLocal * 3.6;

  const shellGrad = ctx.createRadialGradient(
    lightSpotX,
    lightSpotY,
    0.8,
    domeCx,
    0,
    10.4,
  );
  shellGrad.addColorStop(0, "#312F2C");
  shellGrad.addColorStop(0.55, "#0E0E0D");
  shellGrad.addColorStop(1, "#080807");
  ctx.fillStyle = shellGrad;
  ctx.fill();

  ctx.strokeStyle = "rgba(244, 239, 230, 0.26)";
  ctx.lineWidth = 0.72;
  ctx.stroke();

  ctx.save();
  traceElytraPath(ctx);
  ctx.clip();

  ctx.fillStyle = "#080807";
  ctx.beginPath();
  ctx.moveTo(5.1, -1.45);
  ctx.lineTo(5.1, 1.45);
  ctx.lineTo(3.2, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(244, 239, 230, 0.35)";
  ctx.lineWidth = 0.58;
  ctx.beginPath();
  ctx.moveTo(3.3, 0);
  ctx.lineTo(-10.8, 0);
  ctx.stroke();

  for (const sp of SEVEN_SPOTS) {
    const sx = -2.4 + sp.u * 7.6;
    const sy = sp.v * 7.4 + sim.roll * 1.8;
    const nz = Math.sqrt(
      Math.max(0.08, 1 - sp.u * sp.u * 0.65 - sp.v * sp.v * 0.72),
    );
    const tilt = Math.atan2(sy, sx + 2.4);
    const rx = sp.r * (0.45 + 0.55 * nz);
    const ry = sp.r * 0.94;

    ctx.fillStyle = "#D94E1F";
    ctx.beginPath();
    ctx.ellipse(sx, sy, rx, ry, tilt, 0, Math.PI * 2);
    ctx.fill();
  }

  const specX = domeCx + lxLocal * 4.4;
  const specY = domeCy + lyLocal * 4.0;
  const specAngle = Math.atan2(lyLocal, lxLocal) + Math.PI * 0.5;
  const specGrad = ctx.createRadialGradient(specX, specY, 0.1, specX, specY, 3.6);
  specGrad.addColorStop(0, "rgba(244, 239, 230, 0.36)");
  specGrad.addColorStop(0.55, "rgba(244, 239, 230, 0.12)");
  specGrad.addColorStop(1, "rgba(244, 239, 230, 0)");

  ctx.fillStyle = specGrad;
  ctx.beginPath();
  ctx.ellipse(specX, specY, 2.7, 1.55, specAngle, 0, Math.PI * 2);
  ctx.fill();

  if (KEY_LIGHT_Z > 0.2) {
    ctx.strokeStyle = "rgba(244, 239, 230, 0.28)";
    ctx.lineWidth = 0.58;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(specX, specY, 1.9, specAngle - 0.6, specAngle + 0.6);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}
