import {
  attachPose, CLOSE_FALL_MS, fallPose, OPEN_DOCK_MS, UNZIP_END,
  type Pull, type SheetPose,
} from "./keywayDockMotion";
import { PaperMesh } from "./paperMesh";
import { createRenderer } from "./paperRenderer";
import { publishPaper, retirePaper, type PaperSurface, type SheetBounds } from "./paperSurface";

export function measureSheet(plate: HTMLElement): SheetBounds {
  const { left, top, width, height } = plate.getBoundingClientRect();
  return { left, top, width, height };
}

export function surfacePainter(plate: HTMLElement, canvas: HTMLCanvasElement, bounds = measureSheet(plate)) {
  let mesh: PaperMesh | null = null;
  let paint: ReturnType<typeof createRenderer> | null = null;
  let scrollTop = -1;
  const clear = () => {
    if (mesh) retirePaper(mesh);
    canvas.hidden = true;
    plate.style.transform = "";
    plate.style.clipPath = "";
    plate.style.transformOrigin = "";
    plate.removeAttribute("data-bending");
    mesh = null;
    paint = null;
  };
  const draw = (pose: SheetPose, phase: PaperSurface["phase"], progress: number) => {
    if (!mesh || !paint || (phase === "lifting" && scrollTop !== plate.scrollTop)) {
      scrollTop = plate.scrollTop;
      mesh = new PaperMesh(bounds, scrollTop, window.matchMedia("(width > 900px)").matches);
      paint = createRenderer(plate, canvas, mesh);
      canvas.hidden = false;
      plate.setAttribute("data-bending", pose.corner);
    }
    const bend = mesh.update(pose, phase, progress);
    paint(pose, bend);
    publishPaper(mesh);
  };
  return { bounds, draw, clear };
}

export function animateSheet(
  opening: boolean, painter: ReturnType<typeof surfacePainter>, grip: Pull,
  finish: () => void, release?: () => void,
) {
  const duration = opening ? OPEN_DOCK_MS : CLOSE_FALL_MS;
  let frame = 0;
  let released = false;
  const start = performance.now();
  const tick = (now: number) => {
    const progress = Math.max(0, Math.min(1, (now - start) / duration));
    const pose = opening
      ? attachPose(progress, painter.bounds.width, grip)
      : fallPose(progress, painter.bounds, grip);
    painter.draw(pose, opening ? "opening" : "falling", progress);
    if (!opening && !released && progress >= UNZIP_END) {
      release?.();
      released = true;
    }
    if (progress === 1) finish();
    else frame = requestAnimationFrame(tick);
  };
  tick(start);
  return () => cancelAnimationFrame(frame);
}
