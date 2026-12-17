import { useLayoutEffect, useRef, type RefObject } from "react";
import { createPull, liftPose, TEAR_DISTANCE, type Pull } from "./keywayDockMotion";
import { animateSheet, measureSheet, surfacePainter } from "./paperAnimation";
import { watchCorners } from "./paperGrip";
import "./paperMotion.css";

interface MotionProps {
  plateRef: RefObject<HTMLDivElement>;
  phase: "idle" | "opening" | "closing";
  cycle: number;
  onTear(): void;
  onFinish(): void;
  onRelease(): void;
}

const CORNERS = ["top", "bottom"] as const;


export function PaperMotion({ plateRef, phase, cycle, onTear, onFinish, onRelease }: MotionProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controls = useRef<ReturnType<typeof watchCorners> | null>(null);
  const grip = useRef(createPull());
  const callbacks = useRef({ onTear, onFinish, onRelease });
  useLayoutEffect(() => { callbacks.current = { onTear, onFinish, onRelease }; });

  useLayoutEffect(() => {
    const plate = plateRef.current;
    const canvas = canvasRef.current;
    if (!plate || !canvas) return;
    const painter = surfacePainter(plate, canvas);
    const settle = () => callbacks.current.onFinish();
    const renderLift = (pull: Pull) => {
      grip.current = pull;
      painter.draw(liftPose(pull), "lifting", Math.min(1, pull.distance / TEAR_DISTANCE));
    };
    const startGrip = () => watchCorners({
      bounds: painter.bounds,
      render: renderLift,
      clear: () => {
        grip.current = createPull();
        painter.clear();
      },
      commit: pull => {
        grip.current = pull;
        callbacks.current.onTear();
      },
    });
    let stopAnimation: (() => void) | undefined;
    if (phase === "idle") {
      grip.current = createPull();
      controls.current = startGrip();
    } else {
      const pull = phase === "opening" ? createPull() : grip.current;
      stopAnimation = animateSheet(phase === "opening", painter, pull, settle, () => callbacks.current.onRelease());
    }
    const onResize = () => {
      if (phase !== "idle") return settle();
      controls.current?.dispose();
      painter.clear();
      grip.current = createPull();
      Object.assign(painter.bounds, measureSheet(plate));
      controls.current = startGrip();
    };
    const onScroll = () => {
      if (phase !== "idle" || grip.current.distance === 0) return;
      renderLift(grip.current);
    };
    const chooseReleaseEnd = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      if (event.target.closest(".bp-plate-nav")) grip.current = { ...createPull(), corner: "bottom" };
      if (event.target.closest(".bp-plate-header")) grip.current = createPull();
    };
    plate.addEventListener("click", chooseReleaseEnd, true);
    plate.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      plate.removeEventListener("click", chooseReleaseEnd, true);
      plate.removeEventListener("scroll", onScroll);
      controls.current?.dispose();
      controls.current = null;
      stopAnimation?.();
      painter.clear();
    };
  }, [phase, cycle, plateRef]);

  return <>
    <canvas className="bp-paper-optics" aria-hidden="true" ref={canvasRef} hidden />
    {phase === "idle" && CORNERS.map(corner => (
      <button
        type="button"
        className={`bp-paper-corner is-${corner}`}
        key={corner}
        aria-label={`Tear off project sheet from ${corner} corner`}
        title="Pull inward or click to tear off"
        onPointerDown={event => controls.current?.begin(event.nativeEvent, event.currentTarget, corner)}
        onClick={event => {
          if (event.detail !== 0) return;
          grip.current = { ...createPull(), corner };
          callbacks.current.onTear();
        }}
      />
    ))}
  </>;
}
