import React, { useEffect, useRef } from "react";
import {
  applyPaperScroll,
  createLadybug,
  PAINT_RADIUS,
  renderLadybug,
  resizeLadybug,
  shadowCenter,
  startleLadybug,
  stepLadybug,
  type LadybugSim,
} from "./ladybugEngine";
import type { MovingPaper } from "./ladybugPaper";
import type { Habitat, Position } from "./ladybugTerrain";
import { HOLE_X } from "./notebookLight";
import { getPaperSurface } from "./paperSurface";

interface LadybugWalkerProps {
  scrollRef: React.RefObject<HTMLDivElement>;
}

const MAX_PIXEL_RATIO = 2;
const TRACK_INSET = 16;
const MAX_STEP_SECONDS = 0.05;
const MILLISECONDS_PER_SECOND = 1000;
const REST_POSE = { across: 0.68, down: 0.2, heading: -Math.PI * 0.65 };
const START_POSE = { across: 0.56, down: 0.36, heading: Math.PI - 0.32 };

function watchNotebook(workspace: HTMLElement, habitat: Habitat, sim: LadybugSim) {
  const container = workspace.parentElement;
  const track = document.querySelector<HTMLElement>(".bp-spiral-track");
  const spine = document.querySelector<HTMLElement>(".bp-spine");
  const scrollTops = new WeakMap<Element, number>();
  let front: HTMLElement | null = null;
  let underneath: HTMLElement | null = null;
  let windowTop = window.scrollY;

  const measure = () => {
    const bounds = track?.getBoundingClientRect();
    habitat.binding = bounds?.width ? {
      paperLeft: bounds.left + TRACK_INSET,
      top: bounds.top,
      bottom: bounds.bottom,
      scrollTop: 0,
    } : null;
  };

  const cachePages = () => {
    front = container?.querySelector<HTMLElement>(".bp-plate:not(.is-underlay)") ?? null;
    underneath = container?.querySelector<HTMLElement>(".bp-plate.is-underlay") ?? null;
    for (const page of [workspace, front, underneath, spine]) {
      if (page && !scrollTops.has(page)) scrollTops.set(page, page.scrollTop);
    }
  };

  const activePage = (phase: MovingPaper["phase"] | null) =>
    (phase === "falling" ? underneath : front) ?? workspace;

  const syncPitch = (paper: MovingPaper | null) => {
    if (!habitat.binding) return;
    const active = activePage(paper?.phase ?? null);
    habitat.binding.scrollTop = scrollTops.get(active) ?? 0;
  };

  const onScroll = (event: Event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const previous = scrollTops.get(target);
    if (previous === undefined) return;
    const next = target.scrollTop;
    scrollTops.set(target, next);
    const binding = habitat.binding;
    const onSpine = binding && sim.x < binding.paperLeft - HOLE_X;
    const support = onSpine ? spine : activePage(sim.paper.phase);
    if (target === support) applyPaperScroll(sim, previous - next);
  };

  const onWindowScroll = () => {
    const next = window.scrollY;
    // Mobile plates are fixed to the viewport; only the underlying index scrolls with the window.
    if (!habitat.binding && activePage(sim.paper.phase) === workspace) {
      applyPaperScroll(sim, windowTop - next);
    }
    windowTop = next;
  };

  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || event.buttons) return;
    startleLadybug(sim, { x: event.clientX, y: event.clientY });
  };
  measure();
  cachePages();
  const pages = new MutationObserver(cachePages);
  if (container) pages.observe(container, { childList: true });
  const sizes = new ResizeObserver(measure);
  if (track) sizes.observe(track);
  document.addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("scroll", onScroll, { capture: true, passive: true });
  window.addEventListener("scroll", onWindowScroll, { passive: true });
  return {
    syncPitch,
    measure,
    dispose() {
      pages.disconnect();
      sizes.disconnect();
      document.removeEventListener("pointermove", onPointer);
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("scroll", onWindowScroll);
    },
  };
}

function clearPatch(context: CanvasRenderingContext2D, center: Position): void {
  const diameter = PAINT_RADIUS * 2;
  context.clearRect(center.x - PAINT_RADIUS, center.y - PAINT_RADIUS, diameter, diameter);
}

function createPainter(context: CanvasRenderingContext2D) {
  const previous = { x: 0, y: 0 };
  let shadow: Position | null = null;
  return (sim: LadybugSim) => {
    if (shadow) {
      clearPatch(context, previous);
      clearPatch(context, shadow);
      shadow = null;
    }
    if (sim.mode === "offscreen") return;
    renderLadybug(context, sim);
    previous.x = sim.x;
    previous.y = sim.y;
    shadow = shadowCenter(sim);
  };
}

function runWalker(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D, workspace: HTMLElement) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const habitat: Habitat = {
    width: Math.max(1, window.innerWidth),
    height: Math.max(1, window.innerHeight),
    binding: null,
  };
  const sim = createLadybug(
    habitat.width * START_POSE.across,
    habitat.height * START_POSE.down,
    START_POSE.heading,
  );
  const paint = createPainter(context);
  let notebook: ReturnType<typeof watchNotebook> | null = null;
  let lastTime = 0;
  let frameId: number | null = null;

  const resize = () => {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    resizeLadybug(sim, width / habitat.width, height / habitat.height);
    habitat.width = width;
    habitat.height = height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    notebook?.measure();
    if (motion.matches) {
      paint(createLadybug(width * REST_POSE.across, height * REST_POSE.down, REST_POSE.heading));
    }
  };

  const frame = (now: number) => {
    const seconds = Math.min(MAX_STEP_SECONDS, (now - lastTime) / MILLISECONDS_PER_SECOND);
    lastTime = now;
    const paper = getPaperSurface();
    notebook?.syncPitch(paper);
    if (seconds > 0) stepLadybug(sim, seconds, habitat, paper);
    paint(sim);
    frameId = window.requestAnimationFrame(frame);
  };

  const stop = () => {
    if (frameId !== null) window.cancelAnimationFrame(frameId);
    frameId = null;
    notebook?.dispose();
    notebook = null;
    window.removeEventListener("resize", resize);
  };

  const refresh = () => {
    stop();
    if (document.hidden) return;
    resize();
    window.addEventListener("resize", resize);
    if (motion.matches) return;
    notebook = watchNotebook(workspace, habitat, sim);
    lastTime = performance.now();
    frameId = window.requestAnimationFrame(frame);
  };

  refresh();
  document.addEventListener("visibilitychange", refresh);
  motion.addEventListener("change", refresh);
  return () => {
    stop();
    document.removeEventListener("visibilitychange", refresh);
    motion.removeEventListener("change", refresh);
  };
}

export const LadybugWalker: React.FC<LadybugWalkerProps> = ({ scrollRef }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const workspace = scrollRef.current;
    const context = canvas?.getContext("2d");
    if (canvas && context && workspace) return runWalker(canvas, context, workspace);
  }, [scrollRef]);

  return <canvas ref={canvasRef} className="bp-bug-canvas" aria-hidden="true" />;
};
