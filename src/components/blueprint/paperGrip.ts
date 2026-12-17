import { createPull, REST_ANGLE, stepSpring, TEAR_DISTANCE, type Pull } from "./keywayDockMotion.ts";
import type { PaperCorner, SheetBounds } from "./paperSurface.ts";

const PROXIMITY = 100;
const HOVER_LIFT = 42;
const MAX_PULL = TEAR_DISTANCE * 2.6;
const DRAG_SLOP = 5;
const MIN_ANGLE = Math.PI / 8;
const MAX_ANGLE = Math.PI / 2 - MIN_ANGLE;
const MAX_FRAME = 0.05;

interface Grip {
  target: HTMLElement;
  pointerId: number;
  startX: number;
  startY: number;
  corner: PaperCorner;
  dragged: boolean;
}

export function measurePull(across: number, down: number, corner: PaperCorner): Pull {
  const inward = Math.max(0, across);
  const vertical = Math.max(0, corner === "top" ? down : -down);
  const distance = Math.min(MAX_PULL, Math.hypot(inward, vertical));
  const direction = Math.min(MAX_ANGLE, Math.max(MIN_ANGLE, Math.atan2(vertical, inward)));
  return { corner, distance, direction: distance < DRAG_SLOP ? REST_ANGLE : direction };
}

function preview(event: PointerEvent, bounds: SheetBounds): Pull {
  const vertical = event.clientY - bounds.top;
  const corner = vertical < bounds.height / 2 ? "top" : "bottom";
  const along = corner === "top" ? vertical : bounds.height - vertical;
  const separation = Math.hypot(bounds.left + bounds.width - event.clientX, along);
  return { corner, direction: REST_ANGLE, distance: HOVER_LIFT * Math.max(0, 1 - separation / PROXIMITY) };
}

interface GripControls {
  bounds: SheetBounds;
  render(pull: Pull): void;
  commit(pull: Pull): void;
  clear(): void;
}

export function watchCorners(controls: GripControls) {
  let held: Grip | null = null;
  let goal = createPull();
  const spring = { position: 0, speed: 0 };
  let frame: number | null = null;
  let lastTime = 0;

  const tick = (now: number) => {
    const seconds = Math.min(MAX_FRAME, (now - lastTime) / 1000);
    lastTime = now;
    const moving = stepSpring(spring, goal.distance, seconds);
    if (spring.position > 0) controls.render({ ...goal, distance: spring.position });
    else controls.clear();
    frame = moving ? requestAnimationFrame(tick) : null;
  };

  function aim(next: Pull): void {
    if (next.distance === goal.distance && next.direction === goal.direction && next.corner === goal.corner) return;
    goal = next;
    if (frame !== null) return;
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const release = () => {
    const grip = held;
    held = null;
    if (!grip) return;
    grip.target.removeEventListener("lostpointercapture", cancel);
    if (grip.target.hasPointerCapture(grip.pointerId)) grip.target.releasePointerCapture(grip.pointerId);
  };

  function cancel(): void {
    release();
    aim({ ...goal, distance: 0 });
  }

  const begin = (event: PointerEvent, target: HTMLElement, corner: PaperCorner) => {
    if (held || !event.isPrimary || event.button !== 0) return;
    target.setPointerCapture(event.pointerId);
    target.addEventListener("lostpointercapture", cancel);
    held = { target, corner, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, dragged: false };
    aim({ corner, distance: HOVER_LIFT, direction: REST_ANGLE });
  };

  const drag = (grip: Grip, event: PointerEvent) => {
    const across = grip.startX - event.clientX;
    const down = event.clientY - grip.startY;
    if (Math.hypot(across, down) >= DRAG_SLOP) grip.dragged = true;
    if (grip.dragged) aim(measurePull(across, down, grip.corner));
  };

  const move = (event: PointerEvent) => {
    if (!event.isPrimary) return;
    if (held) {
      if (event.pointerId === held.pointerId) drag(held, event);
      return;
    }
    if (event.pointerType === "touch" || event.buttons) return;
    const next = preview(event, controls.bounds);
    if (next.distance) aim(next);
    else if (goal.distance) cancel();
  };

  const end = (event: PointerEvent) => {
    if (event.pointerId !== held?.pointerId) return;
    drag(held, event);
    if (held.dragged && goal.distance < TEAR_DISTANCE) return cancel();
    release();
    controls.commit({ ...goal, distance: Math.max(0, spring.position) });
  };

  const escape = (event: KeyboardEvent) => {
    if (!held || event.key !== "Escape") return;
    event.stopPropagation();
    event.preventDefault();
    cancel();
  };

  const leave = () => { if (!held) cancel(); };
  const onCancel = (event: PointerEvent) => {
    if (event.pointerId === held?.pointerId) cancel();
  };
  const abort = new AbortController();
  const options = { signal: abort.signal };
  window.addEventListener("pointermove", move, options);
  window.addEventListener("pointerup", end, options);
  window.addEventListener("pointercancel", onCancel, options);
  window.addEventListener("blur", cancel, options);
  window.addEventListener("keydown", escape, { ...options, capture: true });
  document.documentElement.addEventListener("pointerleave", leave, options);

  return {
    begin,
    dispose() {
      abort.abort();
      release();
      if (frame !== null) cancelAnimationFrame(frame);
    },
  };
}
