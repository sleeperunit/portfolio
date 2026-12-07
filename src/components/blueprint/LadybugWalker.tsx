import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import {
  applyPaperScroll,
  createLadybug,
  renderLadybug,
  startPageTearFall,
  stepLadybug,
  type PageTearDetail,
  type PointerState,
} from "./ladybugEngine";

interface LadybugWalkerProps {
  scrollRef: React.RefObject<HTMLDivElement>;
}

export const LadybugWalker: React.FC<LadybugWalkerProps> = ({ scrollRef }) => {
  const reducedMotion = useReducedMotion() ?? false;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    if (reducedMotion) {
      const staticBug = createLadybug(
        width * 0.68,
        height * 0.2,
        -Math.PI * 0.65,
      );
      ctx.clearRect(0, 0, width, height);
      renderLadybug(ctx, staticBug);
      return;
    }

    const sim = createLadybug(width * 0.56, height * 0.36, -0.48);
    const pointer: PointerState = { x: -9999, y: -9999 };
    const lastScrollTopByEl = new WeakMap<Element, number>();
    if (scrollRef.current) {
      lastScrollTopByEl.set(scrollRef.current, scrollRef.current.scrollTop);
    }
    let lastWindowScrollY = window.scrollY;
    let lastTime = performance.now();
    let rafId = 0;

    const onMouseMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };

    const onDocumentScroll = (e: Event) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      const isWorkspace = target === scrollRef.current;
      const isPlate = target.classList.contains("bp-plate");
      if (!isWorkspace && !isPlate) return;

      const prevTop = lastScrollTopByEl.get(target) ?? 0;
      const nextTop = target.scrollTop;
      lastScrollTopByEl.set(target, nextTop);
      const deltaY = -(nextTop - prevTop);
      if (deltaY === 0) return;

      if (isWorkspace) {
        const activePlate = document.querySelector(".bp-plate");
        if (activePlate) {
          const pRect = activePlate.getBoundingClientRect();
          if (sim.x >= pRect.left && sim.x <= pRect.right) {
            return;
          }
        }
      }

      const rect = target.getBoundingClientRect();
      if (sim.x >= rect.left && sim.x <= rect.right) {
        applyPaperScroll(sim, deltaY);
      }
    };

    const onWindowScroll = () => {
      const nextY = window.scrollY;
      const deltaY = -(nextY - lastWindowScrollY);
      lastWindowScrollY = nextY;
      if (deltaY !== 0) {
        applyPaperScroll(sim, deltaY);
      }
    };

    const onPageTear = (e: Event) => {
      const customEvent = e as CustomEvent<PageTearDetail>;
      if (customEvent.detail) {
        startPageTearFall(sim, customEvent.detail);
      }
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("scroll", onWindowScroll, { passive: true });
    window.addEventListener("bp-page-tear", onPageTear);
    document.addEventListener("scroll", onDocumentScroll, {
      passive: true,
      capture: true,
    });

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      stepLadybug(sim, dt, width, height, pointer);

      ctx.clearRect(0, 0, width, height);
      renderLadybug(ctx, sim);
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("scroll", onWindowScroll);
      window.removeEventListener("bp-page-tear", onPageTear);
      document.removeEventListener("scroll", onDocumentScroll, true);
    };
  }, [reducedMotion, scrollRef]);

  return <canvas ref={canvasRef} className="bp-bug-canvas" aria-hidden="true" />;
};
