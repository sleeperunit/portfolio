import assert from "node:assert/strict";
import { test } from "node:test";
import { guideTurn, isGuidePath, routeTurn, usesPaperMotion } from "../src/components/blueprint/guideMotion.ts";
import { attachPose, fallPose } from "../src/components/blueprint/keywayDockMotion.ts";
import { PaperMesh } from "../src/components/blueprint/paperMesh.ts";

const PAGE = { left: 388, top: 0, width: 1052, height: 900 };

test("guide links bypass the root fade but unrelated paths and fragments do not turn pages", () => {
  for (const path of ["/docs", "/docs/", "/docs/wayfare/overview#design-principles"]) {
    assert.ok(isGuidePath(path));
  }
  for (const path of ["/docs-other", "/projects/wayfare", "/#projects"]) {
    assert.ok(!isGuidePath(path));
  }
  assert.equal(guideTurn(null, null), null);
  assert.equal(guideTurn(4, 4), null);
});

test("Back to work tears off the project from the top without a root fade", () => {
  const project = { pathname: "/projects/pixel-archives", hash: "", position: null };
  const work = { pathname: "/", hash: "#projects", position: null };
  assert.ok(usesPaperMotion(project.pathname, "/#projects"));
  const turn = routeTurn(project, work);
  assert.equal(turn.opening, false);
  assert.equal(turn.grip.corner, "top");
  assert.equal(routeTurn(work, work), null);
  assert.equal(routeTurn(project, { ...work, hash: "#stack" }), null);
  assert.ok(!usesPaperMotion(project.pathname, "/#stack"));
  assert.ok(!usesPaperMotion("/projects-other", "/#projects"));
});

test("entry and forward turns curl the incoming sheet, then seat every perforation", () => {
  const mesh = new PaperMesh(PAGE, 0);
  for (const from of [null, 0, 3]) {
    const { opening, grip } = guideTurn(from, 4);
    assert.ok(opening);
    const corner = from === null ? 0 : PAGE.height;
    mesh.update(attachPose(0.5, PAGE.width, grip), "opening", 0.5);
    assert.ok(mesh.project(PAGE.width, corner).z > mesh.project(PAGE.width, PAGE.height - corner).z);
    mesh.update(attachPose(1, PAGE.width, grip), "opening", 1);
    assert.ok(mesh.pins.every(pin => pin.locked === 1));
    assert.ok(mesh.project(PAGE.width, corner).z < 1e-6);
  }
});

test("previous guides release bottom-first; leaving the stack tears from the header", () => {
  const mesh = new PaperMesh(PAGE, 87);
  for (const to of [null, 0, 2]) {
    const { opening, grip } = guideTurn(3, to);
    assert.equal(opening, false);
    mesh.update(fallPose(0.15, PAGE, grip), "falling", 0.15);
    assert.equal(mesh.pins[0].locked, to === null ? 0 : 1);
    assert.equal(mesh.pins.at(-1).locked, to === null ? 1 : 0);
  }
});
