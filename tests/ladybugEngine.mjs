import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applyPaperScroll,
  createLadybug,
  resizeLadybug,
  shadowCenter,
  stepLadybug,
} from "../src/components/blueprint/ladybugEngine.ts";
import { COIL_PITCH, HOLE_X, shadowOffset } from "../src/components/blueprint/notebookLight.ts";

const TICK = 1 / 60;
const PAPER_LEFT = 320;
const HOLE_COLUMN = PAPER_LEFT + HOLE_X;
const VIEWPORT = { width: 1200, height: 800 };
const DESK = { ...VIEWPORT, binding: null };
const BINDING = { paperLeft: PAPER_LEFT, top: 8, bottom: VIEWPORT.height, scrollTop: 33 };
const NOTEBOOK = { ...VIEWPORT, binding: BINDING };
const ROW = BINDING.top + COIL_PITCH / 2 - BINDING.scrollTop % COIL_PITCH + COIL_PITCH * 10;
const EPSILON = 1e-6;

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < EPSILON, `${actual} should be close to ${expected}`);
}

function steadyWalker(horizontal, vertical, heading) {
  const bug = createLadybug(horizontal, vertical, heading);
  bug.wanderDelta = 0;
  bug.wanderTimer = 10;
  bug.modeTimer = 10;
  return bug;
}

function rimDistance(horizontal, vertical) {
  const fromRow = vertical - ROW;
  const closest = Math.round(fromRow / COIL_PITCH) * COIL_PITCH;
  return Math.hypot(horizontal - HOLE_COLUMN, fromRow - closest);
}

test("head-on approaches turn into a gap; neither the shell nor the planted feet enter a hole", () => {
  for (const direction of [-1, 1]) {
    const bug = steadyWalker(HOLE_COLUMN - direction * 50, ROW, direction === 1 ? 0 : Math.PI);
    let detour = 0;
    for (let frame = 0; frame < 180; frame++) {
      stepLadybug(bug, TICK, NOTEBOOK, null);
      detour = Math.max(detour, Math.abs(bug.y - ROW));
      assert.ok(rimDistance(bug.x, bug.y) >= 12.6 - EPSILON);
      for (const leg of bug.legs) {
        if (!leg.stepping) assert.ok(rimDistance(leg.footX, leg.footY) >= 5.45 - EPSILON);
      }
    }
    assert.ok(detour > 12);
    assert.ok(direction * (bug.x - HOLE_COLUMN) > 20);
  }
});

test("wire crests lift the body and individual feet; scrolling preserves the local pitch", () => {
  const bug = steadyWalker(PAPER_LEFT - 2, ROW - 13, Math.PI / 2);
  let peak = 0;
  let highestFoot = 0;
  for (let frame = 0; frame < 30; frame++) {
    stepLadybug(bug, TICK, NOTEBOOK, null);
    peak = Math.max(peak, bug.elevation);
    highestFoot = Math.max(highestFoot, ...bug.legs.map((leg) => leg.supportZ));
  }
  assert.ok(peak > 4);
  assert.ok(highestFoot > 1);
  assert.ok(bug.elevation < peak);
  const scrollDelta = COIL_PITCH + 9;
  const scrolled = { ...NOTEBOOK, binding: { ...BINDING, scrollTop: BINDING.scrollTop + scrollDelta } };
  const twin = structuredClone(bug);
  applyPaperScroll(twin, -scrollDelta);
  for (let frame = 0; frame < 50; frame++) {
    stepLadybug(bug, TICK, NOTEBOOK, null);
    stepLadybug(twin, TICK, scrolled, null);
    near(twin.y, bug.y - scrollDelta);
    near(twin.elevation, bug.elevation);
  }
});

test("a hidden binding leaves the same path unobstructed", () => {
  const bug = steadyWalker(HOLE_COLUMN - 32, ROW, 0);
  for (let frame = 0; frame < 80; frame++) stepLadybug(bug, TICK, DESK, null);
  near(bug.y, ROW);
  near(bug.elevation, 0);
  assert.ok(bug.x > HOLE_COLUMN);
});

function surface(phase, progress, shiftX, shiftY = 0) {
  const left = PAPER_LEFT;
  const top = 40;
  return {
    phase, progress, left, top, width: 800, height: 700, corner: "bottom",
    project(localX, localY) {
      return {
        x: left + localX + shiftX,
        y: top + localY + shiftY + localX * progress / 4,
        z: progress * (10 + localY / 10),
      };
    },
  };
}

test("reversing lift stays on the same material point and cancellation restores the rest pose", () => {
  const bug = steadyWalker(600, 300, 0);
  for (const strength of [0.1, 0.9, 0.4, 0.05]) {
    const sheet = surface("lifting", strength, -100 * strength);
    const projected = sheet.project(280, 260);
    stepLadybug(bug, TICK, DESK, sheet);
    applyPaperScroll(bug, 72);
    near(bug.x, projected.x);
    near(bug.y, projected.y);
    near(bug.elevation, projected.z);
    near(bug.heading, Math.atan(strength / 4));
  }
  stepLadybug(bug, TICK, DESK, null);
  near(bug.x, 600);
  near(bug.y, 300);
  near(bug.heading, 0);
  assert.equal(bug.paper.perch, null);
  assert.equal(bug.flight, null);
});

test("fall inherits the dragged anchor, even across a resize; release uses the last projection", () => {
  const bug = steadyWalker(600, 300, 0);
  stepLadybug(bug, TICK, DESK, surface("lifting", 0.8, -60));
  resizeLadybug(bug, 0.5, 0.5);
  const falling = { ...surface("falling", 0.2, 80, 180), width: 400, height: 350 };
  const projected = falling.project(140, 130);
  for (let frame = 0; frame < 90; frame++) stepLadybug(bug, TICK, DESK, falling);
  near(bug.x, projected.x);
  near(bug.y, projected.y);
  stepLadybug(bug, TICK, DESK, null);
  near(bug.flight.origin.x, projected.x);
  near(bug.flight.origin.y, projected.y);
  near(bug.flight.origin.elevation, projected.z);
  const departing = steadyWalker(600, 300, 0);
  stepLadybug(departing, TICK, DESK, surface("falling", 0.9, 0, VIEWPORT.height));
  stepLadybug(departing, TICK, DESK, null);
  assert.equal(departing.mode, "offscreen");
  assert.equal(departing.paper.perch, null);
});

test("a projected edge elicits probing, escape and an occlusion contour, but never picks up a bystander", () => {
  const bug = steadyWalker(280, 300, 0);
  stepLadybug(bug, TICK, DESK, surface("lifting", 0.2, 12));
  assert.equal(bug.mode, "pause_probe");
  assert.ok(bug.targetSpeed > 0 && bug.targetSpeed < bug.speed);
  assert.equal(bug.paper.occluder, null);
  const approachSpeed = bug.speed;
  stepLadybug(bug, TICK, DESK, surface("lifting", 0.8, -36));
  assert.equal(bug.mode, "scurry");
  assert.ok(bug.speed < approachSpeed);
  assert.ok(Math.cos(bug.targetHeading) < 0);
  assert.equal(bug.paper.occluder[0].x, PAPER_LEFT - 36);
  stepLadybug(bug, TICK, DESK, surface("falling", 0.3, -80));
  assert.equal(bug.paper.perch, null);
  stepLadybug(bug, TICK, DESK, null);
  assert.equal(bug.paper.occluder, null);
});

test("flight opens before launch, beats and casts a displaced shadow, then folds on the opposite surface", () => {
  const bug = steadyWalker(700, 250, 0);
  bug.flightDelay = 0;
  stepLadybug(bug, TICK, NOTEBOOK, null);
  const flight = bug.flight;
  assert.ok(flight.spread > 0 && flight.spread < 1);
  near(bug.elevation, 0);
  assert.ok(flight.destination.x < PAPER_LEFT);
  let peak = 0;
  let lowestBeat = 0;
  let highestBeat = 0;
  for (let frame = 0; frame < 200 && bug.flight; frame++) {
    stepLadybug(bug, TICK, NOTEBOOK, null);
    const beforeScroll = bug.y;
    if (bug.flight) applyPaperScroll(bug, 40);
    near(bug.y, beforeScroll);
    peak = Math.max(peak, bug.elevation);
    lowestBeat = Math.min(lowestBeat, flight.beat);
    highestBeat = Math.max(highestBeat, flight.beat);
    const shadow = shadowCenter(bug);
    const offset = shadowOffset(bug.elevation + 2.6 + bug.lift);
    near(shadow.x - bug.x, offset.x);
    near(shadow.y - bug.y, offset.y);
  }
  assert.ok(peak > 30 && lowestBeat < -0.9 && highestBeat > 0.9);
  assert.equal(bug.flight, null);
  near(flight.spread, 0);
  near(bug.elevation, 0);
  assert.equal(bug.mode, "explore_binding");
});
