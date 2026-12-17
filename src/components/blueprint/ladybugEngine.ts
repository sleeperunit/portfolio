import { DAYLIGHT, shadowOffset } from "./notebookLight.ts";
import { advanceFlight, launch, type Flight } from "./ladybugFlight.ts";
import { followPaper, inspectPaper, newContact, type MovingPaper, type PaperContact } from "./ladybugPaper.ts";
import {
  clamp, COIL_HEIGHT, crossingHeading, normalizeAngle, supportBody, supportFoot,
  type Binding, type Habitat, type Position,
} from "./ladybugTerrain.ts";

interface LegConfig {
  sx: number;
  sy: number;
  rx: number;
  ry: number;
  l1: number;
  l2: number;
  lateralSweep: number;
  phaseOffset: number;
}

interface LegState {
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
  supportZ: number;
  lastCycle: number;
}

type EthologyMode =
  | "forage"
  | "pause_probe"
  | "explore_binding"
  | "scurry"
  | "offscreen";
type ExitEdge = 0 | 1 | 2 | 3;

export interface LadybugSim extends Position {
  speed: number;
  heading: number;
  targetHeading: number;
  omega: number;
  mode: EthologyMode;
  modeTimer: number;
  offscreenTimer: number;
  offscreenGrace: number;
  paper: PaperContact;
  flight: Flight | null;
  flightDelay: number;
  elevation: number;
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

const FIRST_FLIGHT_SECONDS = 6;
const FLIGHT_INTERVAL_SECONDS = 16;
const FLIGHT_JITTER_SECONDS = 10;
const SCURRY_SPEED = 108;
const SCURRY_CHANCE = 0.25;
const STARTLE_RADIUS = 48;
const SCURRY_SECONDS = 0.75;
const OFFSCREEN_MARGIN = 42;
const SCROLL_GRACE_SECONDS = 0.85;
const CLIMB_DRAG = 0.58;
const PROBE_RATE = 7.5;
const PROBE_DISTANCE = 34;
const PROBE_SPEED = 14;
const LEG_TUCK = 0.42;
const TERRAIN_REACH = 28;
const BINDING_VISIT_SECONDS = 3.8;
const WIRE_LANE_INSET = 3;
const WIRE_LOOKAHEAD = 9;
const WIRE_CREST = COIL_HEIGHT * 0.7;
const CROSSING_SECONDS = 2;
const SHADOW_SOFTENING_HEIGHT = 40;

const STRIDE_LEN = 6.8;
const SWING_WINDOW = 0.42;
const COXA_Z = 2.4;

// Compact Coccinella limb geometry (+X = forward, +Y = right wing)
// Rear-to-front metachronal tripod wave: Tripod A (L3->R2->L1), Tripod B (R3->L2->R1)
const LEG_CONFIGS: ReadonlyArray<LegConfig> = [
  { sx: 4.4, sy: -2.5, rx: 8.4, ry: -5.8, l1: 3.8, l2: 4.3, lateralSweep: 0.55, phaseOffset: 0.06 },
  { sx: 4.4, sy: 2.5, rx: 8.4, ry: 5.8, l1: 3.8, l2: 4.3, lateralSweep: 0.55, phaseOffset: 0.56 },
  { sx: 0.6, sy: -3.8, rx: 1.1, ry: -8.8, l1: 4.1, l2: 4.6, lateralSweep: 0.05, phaseOffset: 0.53 },
  { sx: 0.6, sy: 3.8, rx: 1.1, ry: 8.8, l1: 4.1, l2: 4.6, lateralSweep: 0.05, phaseOffset: 0.03 },
  { sx: -3.0, sy: -3.5, rx: -6.8, ry: -8.2, l1: 4.4, l2: 5.0, lateralSweep: -0.6, phaseOffset: 0.0 },
  { sx: -3.0, sy: 3.5, rx: -6.8, ry: 8.2, l1: 4.4, l2: 5.0, lateralSweep: -0.6, phaseOffset: 0.5 },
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

function lerp(start: number, end: number, progress: number): number {
  return start + (end - start) * progress;
}

function minimumJerk(fraction: number): number {
  const progress = clamp(fraction, 0, 1);
  return progress ** 3 * (10 + progress * (-15 + 6 * progress));
}

function pickVariedPauseDuration(): number {
  const chance = Math.random();
  if (chance < 0.35) return 0.25 + Math.random() * 0.5;
  if (chance < 0.75) return 1.3 + Math.random() * 2.1;
  return 4.8 + Math.random() * 4.7;
}

function pickVariedWalkDuration(): number {
  const chance = Math.random();
  if (chance < 0.25) return 1.1 + Math.random() * 1.1;
  if (chance < 0.75) return 2.6 + Math.random() * 2.6;
  return 5.5 + Math.random() * 3.0;
}

function pickRandomReentryDelay(): number {
  const chance = Math.random();
  if (chance < 0.3) return 2.5 + Math.random() * 2.5;
  if (chance < 0.75) return 5.5 + Math.random() * 4.5;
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

function createLegsAtPose(positionX: number, positionY: number, heading: number): LegState[] {
  const pose = { x: positionX, y: positionY, heading };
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
      supportZ: 0,
      lastCycle: -1,
    };
  });
}

export function createLadybug(
  positionX: number,
  positionY: number,
  heading: number,
): LadybugSim {
  return {
    x: positionX,
    y: positionY,
    speed: 44,
    heading,
    targetHeading: heading,
    omega: 0,
    mode: "forage",
    modeTimer: pickVariedWalkDuration(),
    offscreenTimer: 0,
    offscreenGrace: 0,
    paper: newContact(),
    flight: null,
    flightDelay: FIRST_FLIGHT_SECONDS + Math.random() * FLIGHT_JITTER_SECONDS / 2,
    elevation: 0,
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
    legs: createLegsAtPose(positionX, positionY, heading),
  };
}

export function applyPaperScroll(sim: LadybugSim, deltaY: number): void {
  if (
    sim.mode === "offscreen" ||
    sim.paper.perch || sim.flight ||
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

export function resizeLadybug(sim: LadybugSim, scaleX: number, scaleY: number): void {
  if (sim.paper.perch) return;
  sim.x *= scaleX;
  sim.y *= scaleY;
  if (sim.flight) {
    sim.flight.origin.x *= scaleX;
    sim.flight.origin.y *= scaleY;
    sim.flight.destination.x *= scaleX;
    sim.flight.destination.y *= scaleY;
  }
  sim.legs = createLegsAtPose(sim.x, sim.y, sim.heading);
}

function spawnAtReturnEdge(sim: LadybugSim, { width, height }: Habitat): void {
  const edge = Math.floor(Math.random() * 4) as ExitEdge;

  const spawnOut = 22;
  const padX = Math.min(84, width * 0.16);
  const padY = Math.min(84, height * 0.16);

  if (edge < 2) {
    sim.x = edge === 0 ? -spawnOut : width + spawnOut;
    sim.y = padY + Math.random() * Math.max(40, height - padY * 2);
    sim.heading = edge === 0 ? 0 : Math.PI;
  } else {
    sim.x = padX + Math.random() * Math.max(40, width - padX * 2);
    sim.y = edge === 2 ? -spawnOut : height + spawnOut;
    sim.heading = edge === 2 ? Math.PI / 2 : -Math.PI / 2;
  }
  sim.heading = normalizeAngle(sim.heading + Math.random() - 0.5);

  sim.targetHeading = sim.heading;
  sim.omega = 0;
  sim.mode = "forage";
  sim.modeTimer = pickVariedWalkDuration();
  sim.offscreenGrace = 0;
  sim.elevation = 0;
  sim.targetSpeed = 42 + Math.random() * 18;
  sim.speed = sim.targetSpeed * 0.85;
  sim.scurryTimer = 0;
  sim.strideClock = 0;
  sim.legs = createLegsAtPose(sim.x, sim.y, sim.heading);
}

function beginLegStep(leg: LegState, sim: LadybugSim, cycleIdx: number): void {
  const leadDist = clamp(sim.speed * 0.11, 0.8, 3.6);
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

function scheduleStep(leg: LegState, sim: LadybugSim): void {
  const shifted = sim.strideClock - leg.config.phaseOffset;
  const cycle = Math.floor(shifted);
  const [idealX, idealY] = localToWorld(sim, leg.config.rx, leg.config.ry);
  const error = Math.hypot(leg.footX - idealX, leg.footY - idealY);
  const inWindow = shifted - cycle < SWING_WINDOW && cycle > leg.lastCycle && error > 0.35;
  if (inWindow || error > 5.8) beginLegStep(leg, sim, cycle);
}

function swingFoot(leg: LegState, advance: number): void {
  leg.stepT = Math.min(1, leg.stepT + advance);
  leg.stepping = leg.stepT < 1;
  const fraction = minimumJerk(leg.stepT);
  leg.footX = lerp(leg.startX, leg.targetX, fraction);
  leg.footY = lerp(leg.startY, leg.targetY, fraction);
  leg.stepZ = leg.stepping ? Math.sin(Math.PI * leg.stepT) * 2 : 0;
}

function placeFoot(leg: LegState, binding: Binding | null): void {
  leg.supportZ = 0;
  if (!binding || Math.abs(leg.footX - binding.paperLeft) > TERRAIN_REACH) return;
  const foot = { x: leg.footX, y: leg.footY };
  leg.supportZ = supportFoot(foot, binding);
  leg.footX = foot.x;
  leg.footY = foot.y;
}

function stepLegs(sim: LadybugSim, dt: number, binding: Binding | null): void {
  const strideSpeed = sim.speed + Math.abs(sim.omega) * 7.5;
  const arcRate = strideSpeed * dt / STRIDE_LEN;
  sim.strideClock += arcRate;

  const isMoving = strideSpeed > 2;
  const swingAdvance = Math.max(dt / 0.12, arcRate / SWING_WINDOW);

  let activeLifts = 0;
  let rollSupportSum = 0;
  let plantedCount = 0;

  for (const leg of sim.legs) {
    if (!leg.stepping && isMoving) scheduleStep(leg, sim);
    if (leg.stepping) swingFoot(leg, swingAdvance);
    placeFoot(leg, binding);
    if (leg.stepping) {
      activeLifts += 1;
    } else {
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

function leaveViewport(sim: LadybugSim): void {
  sim.mode = "offscreen";
  sim.offscreenGrace = 0;
  sim.offscreenTimer = pickRandomReentryDelay();
  sim.paper = newContact();
}

function checkBounds(sim: LadybugSim, habitat: Habitat, seconds: number): void {
  if (sim.x < -OFFSCREEN_MARGIN || sim.x > habitat.width + OFFSCREEN_MARGIN) {
    leaveViewport(sim);
    return;
  }
  // A quick scroll back should bring the same bug and its planted feet back into view.
  if (sim.y < -OFFSCREEN_MARGIN || sim.y > habitat.height + OFFSCREEN_MARGIN) {
    sim.offscreenGrace += seconds;
    if (sim.offscreenGrace >= SCROLL_GRACE_SECONDS) leaveViewport(sim);
  } else {
    sim.offscreenGrace = 0;
  }
}

function forage(sim: LadybugSim): void {
  sim.mode = "forage";
  sim.modeTimer = pickVariedWalkDuration();
  sim.targetSpeed = 42 + Math.random() * 18;
  sim.targetHeading = normalizeAngle(sim.heading + (Math.random() - 0.5) * 1.3);
}

function scurry(sim: LadybugSim, heading: number): void {
  sim.mode = "scurry";
  sim.scurryTimer = SCURRY_SECONDS;
  sim.targetHeading = heading;
  sim.targetSpeed = SCURRY_SPEED;
}

export function startleLadybug(sim: LadybugSim, pointer: Position): void {
  if (sim.mode !== "forage" && sim.mode !== "pause_probe") return;
  if (sim.paper.perch || sim.flight) return;
  const across = sim.x - pointer.x;
  const down = sim.y - pointer.y;
  if (Math.hypot(across, down) < STARTLE_RADIUS) scurry(sim, Math.atan2(down, across));
}

function changePace(sim: LadybugSim, seconds: number): void {
  if (sim.mode === "scurry") {
    sim.scurryTimer -= seconds;
    if (sim.scurryTimer <= 0) forage(sim);
    return;
  }
  sim.modeTimer -= seconds;
  if (sim.modeTimer > 0) return;
  if (sim.mode === "forage") {
    sim.mode = "pause_probe";
    sim.modeTimer = pickVariedPauseDuration();
    sim.targetSpeed = 0;
  } else if (Math.random() < SCURRY_CHANCE) {
    scurry(sim, sim.heading);
  } else {
    forage(sim);
  }
}

function wander(sim: LadybugSim, seconds: number): void {
  changePace(sim, seconds);
  if (sim.mode === "forage") {
    sim.wanderTimer -= seconds;
    if (sim.wanderTimer <= 0) {
      sim.wanderTimer = 0.6 + Math.random() * 1.1;
      sim.wanderDelta = (Math.random() - 0.5) * 0.95;
    }
    sim.targetHeading = normalizeAngle(sim.targetHeading + sim.wanderDelta * seconds);
  } else if (sim.mode === "pause_probe") {
    sim.targetHeading = normalizeAngle(
      sim.targetHeading + Math.sin(sim.probePhase * 0.45) * 0.16 * seconds,
    );
  }
}

function exploreBinding(sim: LadybugSim, binding: Binding | null, seconds: number): void {
  sim.modeTimer -= seconds;
  if (!binding || sim.modeTimer <= 0 || sim.elevation >= WIRE_CREST) {
    forage(sim);
    sim.targetHeading = 0;
    sim.wanderDelta = 0;
    sim.wanderTimer = CROSSING_SECONDS;
    return;
  }
  const along = Math.sign(sim.targetHeading) * WIRE_LOOKAHEAD;
  sim.targetHeading = Math.atan2(along, binding.paperLeft - WIRE_LANE_INSET - sim.x);
}

function chooseCourse(sim: LadybugSim, paper: MovingPaper | null, binding: Binding | null, seconds: number): void {
  const response = paper && inspectPaper(sim, sim.paper, paper, seconds);
  if (!response && sim.mode === "explore_binding") {
    exploreBinding(sim, binding, seconds);
  } else if (!response) {
    wander(sim, seconds);
  } else if (response.action === "flee") {
    scurry(sim, response.heading);
  } else if (sim.mode === "scurry") {
    changePace(sim, seconds);
  } else {
    sim.mode = "pause_probe";
    sim.modeTimer = SCURRY_SECONDS;
    sim.targetHeading = response.heading;
    sim.targetSpeed = clamp(sim.paper.edgeDistance - PROBE_DISTANCE, 0, PROBE_SPEED);
  }
}

function walk(sim: LadybugSim, binding: Binding | null, seconds: number): void {
  const course = sim.mode === "explore_binding"
    ? sim.targetHeading
    : crossingHeading(sim, sim.targetHeading, binding);
  const headingDiff = normalizeAngle(course - sim.heading);
  const turnGain = sim.mode === "scurry" ? 28 : 16;
  const turnDamping = 7.5;
  const angAcc = headingDiff * turnGain - sim.omega * turnDamping;
  sim.omega += angAcc * seconds;
  sim.heading = normalizeAngle(sim.heading + sim.omega * seconds);

  const turnPenalty = Math.max(0.55, 1 - Math.abs(sim.omega) * 0.14);
  const climbing = sim.elevation / COIL_HEIGHT;
  // Brake rather than accelerating into a closing sheet during the escape turn.
  const alignment = sim.mode === "scurry" ? Math.max(0, Math.cos(headingDiff)) : 1;
  const desiredSpeed = sim.targetSpeed * alignment * turnPenalty * (1 - climbing * CLIMB_DRAG);
  const accelRate = sim.speed < desiredSpeed ? 8 : 11;
  sim.speed += (desiredSpeed - sim.speed) * Math.min(1, seconds * accelRate);
  sim.x += Math.cos(sim.heading) * sim.speed * seconds;
  sim.y += Math.sin(sim.heading) * sim.speed * seconds;
  sim.elevation = supportBody(sim, binding);
  stepLegs(sim, seconds, binding);
}

function stepAntennae(sim: LadybugSim, dt: number): void {
  sim.probePhase += dt * PROBE_RATE;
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
}

function holdPose(sim: LadybugSim, spread: number): void {
  sim.speed = 0;
  sim.omega = 0;
  sim.lift = 0;
  sim.roll = 0;
  for (const leg of sim.legs) {
    const { rx, ry } = leg.config;
    const [footX, footY] = localToWorld(sim, rx - spread, ry * (1 - LEG_TUCK * spread));
    leg.footX = footX;
    leg.footY = footY;
    leg.stepping = false;
    leg.stepZ = spread;
    leg.supportZ = 0;
  }
}

function takeOff(sim: LadybugSim, habitat: Habitat): void {
  sim.flight = launch(sim, habitat);
  sim.flightDelay = FLIGHT_INTERVAL_SECONDS + Math.random() * FLIGHT_JITTER_SECONDS;
  sim.offscreenGrace = 0;
}

function fly(sim: LadybugSim, flight: Flight, habitat: Habitat, seconds: number): void {
  const landed = advanceFlight(sim, flight, seconds);
  holdPose(sim, flight.spread);
  if (!landed) return;
  sim.flight = null;
  sim.elevation = supportBody(sim, habitat.binding);
  forage(sim);
  if (habitat.binding && sim.x < habitat.binding.paperLeft) {
    // Approach along the wire first: a direct crossing through a gap misses the crest.
    sim.mode = "explore_binding";
    sim.modeTimer = BINDING_VISIT_SECONDS;
    sim.targetHeading = sim.y < habitat.height / 2 ? Math.PI / 4 : -Math.PI / 4;
  }
  stepLegs(sim, seconds, habitat.binding);
}

function inViewport(sim: LadybugSim, habitat: Habitat): boolean {
  return sim.x >= 0 && sim.x <= habitat.width && sim.y >= 0 && sim.y <= habitat.height;
}

function handleSheet(sim: LadybugSim, habitat: Habitat, paper: MovingPaper | null): boolean {
  const interaction = followPaper(sim, sim.paper, paper, !sim.flight && sim.elevation === 0);
  if (interaction === "riding") {
    sim.mode = "pause_probe";
    holdPose(sim, 0);
    return true;
  }
  if (interaction === "cancelled") {
    holdPose(sim, 0);
    forage(sim);
    return true;
  }
  if (interaction === "released") {
    if (inViewport(sim, habitat)) takeOff(sim, habitat);
    else leaveViewport(sim);
    return true;
  }
  return false;
}

function nearbySurface(sim: LadybugSim, paper: MovingPaper | null): MovingPaper | null {
  if (!paper || paper.phase !== "lifting" || sim.paper.perch) return paper;
  const projected = paper.project(sim.x - paper.left, sim.y - paper.top);
  const cornerY = paper.corner === "top" ? paper.top : paper.top + paper.height;
  const reach = 110;
  const nearby = Math.hypot(sim.x - paper.left - paper.width, sim.y - cornerY) < reach;
  // A tiny corner lift leaves most of the printed surface undisturbed.
  return nearby || projected.z > 0.5 || sim.x < paper.left ? paper : null;
}

function advanceTravel(sim: LadybugSim, seconds: number, habitat: Habitat, paper: MovingPaper | null): void {
  if (handleSheet(sim, habitat, paper)) return;
  if (!paper && !sim.flight && inViewport(sim, habitat)) {
    sim.flightDelay -= seconds;
    if (sim.flightDelay <= 0) takeOff(sim, habitat);
  }
  if (sim.flight) {
    fly(sim, sim.flight, habitat, seconds);
    return;
  }
  chooseCourse(sim, paper, habitat.binding, seconds);
  walk(sim, habitat.binding, seconds);
  checkBounds(sim, habitat, seconds);
}

export function stepLadybug(
  sim: LadybugSim,
  seconds: number,
  habitat: Habitat,
  paper: MovingPaper | null,
): void {
  if (sim.mode === "offscreen") {
    sim.offscreenTimer -= seconds;
    if (sim.offscreenTimer <= 0) spawnAtReturnEdge(sim, habitat);
    return;
  }
  advanceTravel(sim, seconds, habitat, nearbySurface(sim, paper));
  stepAntennae(sim, seconds);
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
  const reach = Math.hypot(dx, dy);
  const dz = fz - sz;
  const dist3D = Math.hypot(reach, dz);
  const minDist = Math.abs(l1 - l2) + 0.05;
  const maxDist = l1 + l2 - 0.05;
  const dc = clamp(dist3D, minDist, maxDist);

  const rSafe = Math.max(0.05, reach);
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

function projectScreen(horizontal: number, vertical: number, depth: number): [number, number] {
  return [horizontal, vertical - depth * 0.45];
}

function projectShadow(horizontal: number, vertical: number, depth: number): [number, number] {
  const offset = shadowOffset(depth);
  return [horizontal + offset.x, vertical + offset.y];
}

function climbingHeight(sim: LadybugSim): number {
  // A projected page or flight pose already includes screen displacement.
  return sim.paper.perch || sim.flight ? 0 : sim.elevation;
}

function renderArticulatedLegs(
  ctx: CanvasRenderingContext2D,
  sim: LadybugSim,
): void {
  const cosFwd = Math.cos(sim.heading);
  const sinFwd = Math.sin(sim.heading);
  const climb = climbingHeight(sim);
  const coxaZ = COXA_Z + sim.lift * 0.6 + climb;
  const aboveGround = sim.paper.perch ? 0 : sim.elevation - climb;

  for (const leg of sim.legs) {
    const [wsx, wsy] = localToWorld(sim, leg.config.sx, leg.config.sy);
    const sz = coxaZ + Math.sign(leg.config.sy) * sim.roll * 1.6;
    const fx = leg.footX;
    const fy = leg.footY;
    const fz = leg.stepZ + leg.supportZ;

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

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (aboveGround < SHADOW_SOFTENING_HEIGHT) {
      const [sShX, sShY] = projectShadow(wsx, wsy, sz + aboveGround);
      const [kShX, kShY] = projectShadow(knee.x, knee.y, knee.z + aboveGround);
      const [fShX, fShY] = projectShadow(fx, fy, fz + aboveGround);
      ctx.globalAlpha = 1 - aboveGround / SHADOW_SOFTENING_HEIGHT;
      ctx.strokeStyle = "rgba(14, 14, 13, 0.128)";
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(sShX, sShY);
      ctx.lineTo(kShX, kShY);
      ctx.lineTo(fShX, fShY);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    if (fz + aboveGround < 0.25) {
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

const CASE_HINGE = 4.4;
const CASE_ANGLE = Math.PI / 3.5;
const SIDES = [-1, 1] as const;
const BODY_HEIGHT = 2.6;
export const PAINT_RADIUS = 34;

export function shadowCenter(sim: LadybugSim): Position {
  const offset = shadowOffset((sim.paper.perch ? 0 : sim.elevation) + BODY_HEIGHT + sim.lift);
  return { x: sim.x + offset.x, y: sim.y + offset.y };
}

function drawShadow(ctx: CanvasRenderingContext2D, sim: LadybugSim): void {
  const center = shadowCenter(sim);
  const softness = sim.paper.perch ? 0 : sim.elevation / (sim.elevation + SHADOW_SOFTENING_HEIGHT);
  const spread = sim.flight?.spread ?? 0;
  ctx.save();
  ctx.translate(center.x, center.y);
  ctx.rotate(sim.heading);
  ctx.scale(12 + softness * 9, 9 + softness * 8 + spread * 7);
  const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  shade.addColorStop(0, "rgba(14, 14, 13, 0.24)");
  shade.addColorStop(0.76 - softness * 0.6, "rgba(14, 14, 13, 0.17)");
  shade.addColorStop(1, "rgba(14, 14, 13, 0)");
  ctx.globalAlpha = 1 - softness * 0.7;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fillStyle = shade;
  ctx.fill();
  ctx.restore();
}

function drawHindwings(ctx: CanvasRenderingContext2D, flight: Flight): void {
  ctx.fillStyle = "#181613";
  ctx.beginPath();
  ctx.ellipse(-2.5, 0, 7.4, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();
  const extension = flight.spread ** 2;
  for (const side of SIDES) {
    ctx.save();
    ctx.translate(2, side * 2);
    ctx.scale(1, side);
    ctx.rotate(-extension * (0.68 + flight.beat * 0.38));
    ctx.scale(0.35 + extension * 0.65, 0.8 + flight.beat * 0.24);
    ctx.globalAlpha = extension;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-7, -4.5, -21, -5.5, -22, -1);
    ctx.bezierCurveTo(-24, 4.5, -10, 5.4, 0, 0);
    ctx.fillStyle = "rgba(247, 224, 184, 0.65)";
    ctx.fill();
    ctx.lineWidth = 0.65;
    ctx.strokeStyle = "rgba(65, 43, 27, 0.74)";
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-12, -1.8, -22, -1);
    ctx.moveTo(-9, -0.9);
    ctx.lineTo(-17, 3.4);
    ctx.stroke();
    ctx.restore();
  }
}

function drawCases(ctx: CanvasRenderingContext2D, sim: LadybugSim): void {
  const flight = sim.flight;
  if (!flight?.spread) {
    drawShell(ctx, sim.roll, sim.heading);
    return;
  }
  drawHindwings(ctx, flight);
  for (const side of SIDES) {
    const rotation = -side * CASE_ANGLE * flight.spread;
    ctx.save();
    ctx.translate(CASE_HINGE, 0);
    ctx.rotate(rotation);
    ctx.translate(-CASE_HINGE, 0);
    ctx.beginPath();
    ctx.rect(-12, 0, 18, side * 10);
    ctx.clip();
    drawShell(ctx, sim.roll, sim.heading + rotation);
    ctx.restore();
  }
}

function clipRaisedPaper(ctx: CanvasRenderingContext2D, sim: LadybugSim): void {
  const outline = sim.paper.occluder;
  if (!outline) return;
  const extent = PAINT_RADIUS * 2;
  ctx.beginPath();
  ctx.rect(sim.x - extent, sim.y - extent, extent * 2, extent * 2);
  ctx.moveTo(outline[0].x, outline[0].y);
  for (const point of outline) ctx.lineTo(point.x, point.y);
  ctx.closePath();
  ctx.clip("evenodd");
}

export function renderLadybug(ctx: CanvasRenderingContext2D, sim: LadybugSim): void {
  if (sim.mode === "offscreen") return;
  ctx.save();
  clipRaisedPaper(ctx, sim);
  drawShadow(ctx, sim);
  renderArticulatedLegs(ctx, sim);
  const rise = COXA_Z * 0.35 + sim.lift * 0.9 + climbingHeight(sim) * 0.45;
  ctx.translate(sim.x, sim.y - rise);
  ctx.rotate(sim.heading);
  drawHead(ctx, sim);
  drawCases(ctx, sim);
  ctx.restore();
}

function localDaylight(heading: number): Position {
  const cosNeg = Math.cos(-heading);
  const sinNeg = Math.sin(-heading);
  return {
    x: DAYLIGHT.x * cosNeg - DAYLIGHT.y * sinNeg,
    y: DAYLIGHT.x * sinNeg + DAYLIGHT.y * cosNeg,
  };
}

function drawHead(ctx: CanvasRenderingContext2D, sim: LadybugSim): void {
  const { x: lxLocal, y: lyLocal } = localDaylight(sim.heading);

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
}

function drawShell(ctx: CanvasRenderingContext2D, roll: number, heading: number): void {
  const { x: lxLocal, y: lyLocal } = localDaylight(heading);
  traceElytraPath(ctx);
  const domeCx = -2.4;
  const domeCy = roll * 4.5;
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
    const sy = sp.v * 7.4 + roll * 1.8;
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

  if (DAYLIGHT.z > 0.2) {
    ctx.strokeStyle = "rgba(244, 239, 230, 0.28)";
    ctx.lineWidth = 0.58;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(specX, specY, 1.9, specAngle - 0.6, specAngle + 0.6);
    ctx.stroke();
  }

  ctx.restore();
}
