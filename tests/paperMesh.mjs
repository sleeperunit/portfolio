import assert from "node:assert/strict";
import { test } from "node:test";
import { attachPose, createPull, fallPose, liftPose, stepSpring, TEAR_DISTANCE } from "../src/components/blueprint/keywayDockMotion.ts";
import { measurePull } from "../src/components/blueprint/paperGrip.ts";
import { foldTip, PaperMesh } from "../src/components/blueprint/paperMesh.ts";
import { DAYLIGHT, shadowOffset, COIL_PITCH, HOLE_X } from "../src/components/blueprint/notebookLight.ts";
import { createLadybug, startleLadybug, stepLadybug } from "../src/components/blueprint/ladybugEngine.ts";

const PAGE = { left: 388, top: 8, width: 1052, height: 900 };
const EPSILON = 1e-5;
const CORNERS = ["top", "bottom"];

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < EPSILON, `${actual} should be close to ${expected}`);
}

function checkAnchor(mesh, pin) {
  const point = mesh.project(HOLE_X, pin.height);
  near(point.x, mesh.left + HOLE_X);
  near(point.y, mesh.top + pin.height);
  near(point.z, 0);
}

test("a seated page is flat; daylight throws longer shadows down and right as it rises", () => {
  const mesh = new PaperMesh(PAGE, 0);
  mesh.update(attachPose(1, PAGE.width), "opening", 1);
  for (const row of mesh.rows) for (const vertex of row) {
    near(vertex.x, vertex.horizontal);
    near(vertex.y, vertex.vertical);
    near(vertex.z, 0);
  }
  const cast = shadowOffset(10);
  assert.ok(cast.x > 0 && cast.y > 0);
  near(cast.x / cast.y, DAYLIGHT.x / DAYLIGHT.y);
  near(shadowOffset(20).x, cast.x * 2);
});

test("a local curl reverses the grabbed tip without shifting any anchored holes", () => {
  for (const corner of CORNERS) {
    const mesh = new PaperMesh(PAGE, 53);
    const pull = { ...createPull(), corner, distance: TEAR_DISTANCE / 2 };
    const bend = mesh.update(liftPose(pull), "lifting", 0.5);
    const tip = mesh.project(mesh.width, corner === "top" ? 0 : mesh.height);
    assert.ok(tip.z > 10 && tip.x < PAGE.left + PAGE.width - 20);
    assert.equal(foldTip(bend, mesh).length, 3);
    for (const pin of mesh.pins) checkAnchor(mesh, pin);
  }
});

test("each tear starts at the chosen end and frees holes monotonically at any scroll phase", () => {
  for (const corner of CORNERS) {
    for (const scrollTop of [0, 14, 18.5, 75, 628]) {
      const mesh = new PaperMesh(PAGE, scrollTop);
      const ordered = corner === "top" ? mesh.pins : mesh.pins.slice().reverse();
      const grip = { ...createPull(), corner };
      for (let step = 0; step <= 40; step++) {
        const progress = step / 100;
        const before = ordered.map(pin => pin.locked);
        mesh.update(fallPose(progress, PAGE, grip), "falling", progress);
        let last = 0;
        for (const [index, pin] of ordered.entries()) {
          near((pin.height + scrollTop) % COIL_PITCH, COIL_PITCH / 2);
          assert.ok(pin.locked <= before[index] && pin.locked >= last);
          if (pin.locked === 1) checkAnchor(mesh, pin);
          last = pin.locked;
        }
        assert.ok(mesh.outline().every(point => Object.values(point).every(Number.isFinite)));
      }
      assert.ok(ordered.every(pin => pin.locked === 0));
    }
  }
});

test("a cancelled pull damps to rest at low and high refresh rates", () => {
  for (const rate of [20, 60, 120]) {
    const spring = { position: 0, speed: 0 };
    for (let frame = 0; frame < rate; frame++) stepSpring(spring, TEAR_DISTANCE, 1 / rate);
    near(spring.position, TEAR_DISTANCE);
    for (let frame = 0; frame < rate; frame++) stepSpring(spring, 0, 1 / rate);
    assert.deepEqual(spring, { position: 0, speed: 0 });
  }
  near(measurePull(-18, 25, "bottom").distance, 0);
  near(measurePull(60, -80, "bottom").distance, 100);
});

test("the same material point carries the walker across the drag-to-fall handoff", () => {
  const mesh = new PaperMesh(PAGE, 22);
  const habitat = { width: 1440, height: 908, binding: null };
  const bug = createLadybug(850, 200, 0);
  const pull = measurePull(137, 97, "top");
  mesh.update(liftPose(pull), "lifting", 1);
  stepLadybug(bug, 1 / 60, habitat, mesh);
  const lifted = { x: bug.x, y: bug.y, z: bug.elevation };
  mesh.update(fallPose(0, PAGE, pull), "falling", 0);
  stepLadybug(bug, 1 / 60, habitat, mesh);
  near(bug.x, lifted.x);
  near(bug.y, lifted.y);
  near(bug.elevation, lifted.z);
});

test("a distant raised corner leaves the walker free; a near pointer startles once rather than steering", () => {
  const mesh = new PaperMesh(PAGE, 0);
  const bug = createLadybug(700, 240, 0);
  const habitat = { width: 1440, height: 908, binding: null };
  mesh.update(liftPose(measurePull(20, 20, "top")), "lifting", 0.3);
  stepLadybug(bug, 1 / 60, habitat, mesh);
  assert.equal(bug.paper.perch, null);
  assert.ok(bug.x > 700);
  startleLadybug(bug, { x: bug.x - 8, y: bug.y });
  assert.equal(bug.mode, "scurry");
  near(bug.targetHeading, 0);
  startleLadybug(bug, { x: bug.x + 8, y: bug.y });
  near(bug.targetHeading, 0);
});

test("gravity clears the entire sheet even with a bottom-first release on an ultrawide display", () => {
  for (const width of [390, 1440, 3200]) {
    const mesh = new PaperMesh({ ...PAGE, width }, 0);
    const grip = measurePull(200, -100, "bottom");
    mesh.update(fallPose(1, mesh, grip), "falling", 1);
    for (const row of mesh.rows) for (const vertex of row) {
      assert.ok(mesh.project(vertex.horizontal, vertex.vertical).y > PAGE.top + PAGE.height);
    }
  }
});
