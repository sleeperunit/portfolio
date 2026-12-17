import type { GuideTurn } from "./guideMotion";
import { animateSheet, measureSheet, surfacePainter } from "./paperAnimation";
import type { SheetBounds } from "./paperSurface";
import { flexBinding } from "./spiralMotion";
import "./paperMotion.css";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

export interface SheetSnapshot {
  motion: GuideTurn;
  print: HTMLElement;
  bounds: SheetBounds;
  scrollTop: number;
}

function visiblePaper(source: HTMLElement) {
  const bounds = measureSheet(source);
  const toolbar = document.querySelector<HTMLElement>(".bp-guide-menu");
  const inset = toolbar && getComputedStyle(toolbar).position === "sticky"
    ? toolbar.getBoundingClientRect().bottom : 0;
  const top = Math.max(bounds.top, inset);
  const bottom = Math.min(window.innerHeight, bounds.top + bounds.height);
  return {
    bounds: { ...bounds, top, height: bottom - top },
    scrollTop: source.scrollTop + top - bounds.top,
  };
}

function freezePrint(sheet: HTMLElement): HTMLElement {
  const print = sheet.cloneNode(true) as HTMLElement;
  // Keep fragment navigation and SVG references scoped to the live document.
  print.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
  const holes = print.querySelector(".bp-plate-keyways pattern");
  if (holes) {
    holes.id = "bp-departing-holes";
    print.querySelector(".bp-plate-keyways rect")?.setAttribute("fill", `url(#${holes.id})`);
  }
  return print;
}

export function captureSheet(motion: GuideTurn): SheetSnapshot | null {
  if (window.matchMedia(REDUCED_MOTION).matches) return null;
  const source = document.querySelector<HTMLElement>(".bp-plate:not(.is-underlay)")
    ?? document.getElementById("bp-workspace-scroll");
  const sheet = source?.firstElementChild;
  if (!source || !(sheet instanceof HTMLElement)) return null;
  const viewport = visiblePaper(source);
  if (viewport.bounds.height <= 0) return null;
  return { motion, print: freezePrint(sheet), ...viewport };
}

function mountPrint(shell: HTMLElement, snapshot: SheetSnapshot, bounds: SheetBounds) {
  const layer = document.createElement("div");
  layer.className = "bp-route-layer";
  layer.inert = true;
  layer.setAttribute("aria-hidden", "true");
  for (const [dimension, length] of Object.entries(bounds)) {
    layer.style.setProperty(dimension, `${length}px`);
  }
  const page = document.createElement("div");
  page.className = "bp-route-print";
  page.append(snapshot.print);
  layer.append(page);
  shell.append(layer);
  page.scrollTop = snapshot.scrollTop;
  return { layer, page };
}

function cancelOnInteraction(turn: AbortController) {
  const settle = () => turn.abort();
  const options = { signal: turn.signal, capture: true, passive: true };
  for (const event of ["resize", "pointerdown", "wheel", "keydown", "pagehide"]) {
    window.addEventListener(event, settle, options);
  }
  window.matchMedia(REDUCED_MOTION).addEventListener("change", settle, options);
}

function incomingBounds(page: HTMLElement) {
  // Animate only the visible paper, not the full height of a long mobile guide.
  page.scrollTop = 0;
  const bounds = measureSheet(page);
  bounds.height = Math.min(window.innerHeight - bounds.top, bounds.height);
  return bounds;
}

function prepareTurn(snapshot: SheetSnapshot) {
  const live = document.getElementById("bp-workspace-scroll");
  const workspace = live?.parentElement;
  const shell = workspace?.closest<HTMLElement>(".bp-shell");
  if (!live || !workspace || !shell) return null;
  const { opening } = snapshot.motion;
  const bounds = opening ? incomingBounds(live) : snapshot.bounds;
  if (bounds.height <= 0) return null;
  return { live, workspace, shell, bounds, ...mountPrint(shell, snapshot, bounds) };
}

export function playTurn(snapshot: SheetSnapshot): AbortController | null {
  const stage = prepareTurn(snapshot);
  if (!stage) return null;
  const { live, workspace, shell, bounds, layer, page } = stage;
  const { opening, grip } = snapshot.motion;
  const canvas = document.createElement("canvas");
  canvas.className = "bp-route-optics";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.height = `${bounds.height}px`;
  const foreground = opening ? workspace : layer;
  foreground.dataset.sheetTurn = opening ? "attach" : "detach";
  foreground.append(canvas);

  const painter = surfacePainter(opening ? live : page, canvas, bounds);
  const wire = shell.querySelector<HTMLElement>(".bp-spiral-flex-wrap");
  const pulse = wire && flexBinding(wire, opening ? "attach" : "detach");
  const turn = new AbortController();
  const stop = animateSheet(opening, painter, grip, () => turn.abort());
  turn.signal.addEventListener("abort", () => {
    stop();
    pulse?.cancel();
    painter.clear();
    delete foreground.dataset.sheetTurn;
    canvas.remove();
    layer.remove();
  }, { once: true });
  cancelOnInteraction(turn);
  return turn;
}
