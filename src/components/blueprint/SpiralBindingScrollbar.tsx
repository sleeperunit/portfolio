import React, { useCallback, useEffect, useId, useRef } from "react";
import { COIL_PITCH, DAYLIGHT, HOLE_X, shadowOffset } from "./notebookLight";
import { flexBinding } from "./spiralMotion";

export interface SpiralPulse {
  kind: "attach" | "detach";
  nonce: number;
}

interface SpiralBindingScrollbarProps {
  scrollRef: React.RefObject<HTMLDivElement>;
  scrollTarget?: HTMLElement | null;
  pulse?: SpiralPulse | null;
}

interface SpiralMetrics {
  scrollTop: number;
  maxScroll: number;
  clientHeight: number;
  trackHeight: number;
  thumbHeight: number;
  maxThumbTop: number;
}

const MIN_THUMB_HEIGHT = COIL_PITCH * 2;
const MAX_THUMB_HEIGHT = 180;

const TRACK_WIDTH = 34;
const PAPER_LEFT = 16;
const SPINE_HOLE = 6;
const PAPER_HOLE = PAPER_LEFT + HOLE_X;
const HOLE_CENTER = COIL_PITCH / 2;
const COIL_CENTER = (SPINE_HOLE + PAPER_HOLE) / 2;
const COIL_RISE = 4;
const COIL_ELEVATION = 5.5;
const WIRE_RADIUS = 2.9;
const CREST = HOLE_CENTER - COIL_RISE;
const GLINT_CENTER = COIL_CENTER + DAYLIGHT.x * (COIL_CENTER - SPINE_HOLE);

function coilArc(elevation: number): string {
  const cast = shadowOffset(elevation);
  // A quadratic's control point contributes half the displacement at the crown.
  const controlX = COIL_CENTER + 2 * cast.x;
  const controlY = HOLE_CENTER + 2 * (cast.y - COIL_RISE);
  return `M ${SPINE_HOLE} ${HOLE_CENTER} Q ${controlX} ${controlY} ${PAPER_HOLE} ${HOLE_CENTER}`;
}

const WIRE_ARC = coilArc(0);
const SHADOW_ARC = coilArc(COIL_ELEVATION);

const CoilContact: React.FC<{ socketId: string }> = ({ socketId }) => (
  <>
    <circle
      cx={SPINE_HOLE}
      cy={HOLE_CENTER}
      r="3.4"
      fill="#060605"
      stroke="rgba(244, 239, 230, 0.18)"
      strokeWidth="0.85"
    />
    <circle cx={PAPER_HOLE} cy={HOLE_CENTER} r="7" fill={`url(#${socketId})`} />
    <g fill="none" stroke="#352414" strokeLinecap="round">
      <path d={SHADOW_ARC} strokeWidth="11" strokeOpacity="0.045" />
      <path d={SHADOW_ARC} strokeWidth="8.5" strokeOpacity="0.09" />
      <path d={SHADOW_ARC} strokeWidth="6" strokeOpacity="0.14" />
    </g>
  </>
);

const CoilStrip: React.FC<{ active?: boolean }> = ({ active = false }) => {
  const uid = useId().replace(/:/g, "");
  const patternId = `bp-spiral-pattern-${uid}`;
  const metalId = `bp-spiral-metal-${uid}`;
  const glintId = `bp-spiral-glint-${uid}`;
  const socketId = `bp-spiral-socket-${uid}`;
  const [rim, highlight, body, shade, underside] = active
    ? ["#EC6F43", "#FF9965", "#D94E1F", "#912C0C", "#581A06"]
    : ["#847B6F", "#ABA296", "#5F5A53", "#302E2B", "#151412"];

  return (
    <svg className="bp-spiral-svg" width={TRACK_WIDTH} height="100%">
      <defs>
        <linearGradient
          id={metalId}
          gradientUnits="userSpaceOnUse"
          x1={COIL_CENTER}
          y1={CREST - WIRE_RADIUS}
          x2={COIL_CENTER + shadowOffset(WIRE_RADIUS).x}
          y2={HOLE_CENTER + WIRE_RADIUS}
        >
          <stop offset="0%" stopColor={rim} />
          <stop offset="17%" stopColor={highlight} />
          <stop offset="38%" stopColor={body} />
          <stop offset="68%" stopColor={shade} />
          <stop offset="100%" stopColor={underside} />
        </linearGradient>
        <radialGradient
          id={glintId}
          gradientUnits="userSpaceOnUse"
          cx={GLINT_CENTER}
          cy={CREST}
          r={COIL_CENTER - SPINE_HOLE}
        >
          <stop offset="0%" stopColor="#FFFBEA" stopOpacity="0.96" />
          <stop offset="38%" stopColor="#FFF4DB" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#FFF4DB" stopOpacity="0" />
        </radialGradient>
        {!active && (
          <radialGradient id={socketId}>
            <stop offset="48%" stopColor="#291B0C" stopOpacity="0.36" />
            <stop offset="100%" stopColor="#291B0C" stopOpacity="0" />
          </radialGradient>
        )}
        <pattern id={patternId} width={TRACK_WIDTH} height={COIL_PITCH} patternUnits="userSpaceOnUse">
          {/* The thumb recolours the same wire; its shadow is already on the paper. */}
          {!active && <CoilContact socketId={socketId} />}
          <g fill="none" strokeLinecap="round">
            <path d={WIRE_ARC} stroke={`url(#${metalId})`} strokeWidth={WIRE_RADIUS * 2} />
            <path
              d={WIRE_ARC}
              transform="translate(0 2.2)"
              stroke={active ? "#4A1706" : "#121210"}
              strokeWidth="0.8"
              strokeOpacity="0.62"
            />
            <path d={WIRE_ARC} transform="translate(0 -1.9)" stroke={`url(#${glintId})`} />
          </g>
        </pattern>
      </defs>
      <rect width={TRACK_WIDTH} height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
};

export const SpiralBindingScrollbar: React.FC<SpiralBindingScrollbarProps> = ({
  scrollRef,
  scrollTarget = null,
  pulse = null,
}) => {
  const uid = useId().replace(/:/g, "");
  const seamShadowId = `bp-spiral-seam-${uid}`;

  const trackRef = useRef<HTMLDivElement>(null);
  const flexWrapRef = useRef<HTMLDivElement>(null);
  const coilsRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const thumbCoilsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = flexWrapRef.current;
    if (!pulse || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animation = flexBinding(el, pulse.kind);
    return () => animation.cancel();
  }, [pulse]);

  const draggingRef = useRef(false);
  const dragOffsetYRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const resolveScrollEl = useCallback(
    () => scrollTarget ?? scrollRef.current,
    [scrollTarget, scrollRef],
  );

  const readMetrics = useCallback((): SpiralMetrics | null => {
    const scrollEl = resolveScrollEl();
    const trackEl = trackRef.current;
    if (!scrollEl || !trackEl) return null;

    const trackHeight = trackEl.clientHeight;
    const clientHeight = scrollEl.clientHeight;
    const scrollHeight = scrollEl.scrollHeight;
    const maxScroll = Math.max(0, scrollHeight - clientHeight);

    const rawThumb =
      scrollHeight > 0 ? (clientHeight / scrollHeight) * trackHeight : trackHeight;
    const thumbHeight = Math.max(
      MIN_THUMB_HEIGHT,
      Math.min(MAX_THUMB_HEIGHT, rawThumb, trackHeight),
    );
    const maxThumbTop = Math.max(0, trackHeight - thumbHeight);

    return {
      scrollTop: scrollEl.scrollTop,
      maxScroll,
      clientHeight,
      trackHeight,
      thumbHeight,
      maxThumbTop,
    };
  }, [resolveScrollEl]);

  const applyVisuals = useCallback(() => {
    rafRef.current = null;
    const metrics = readMetrics();
    if (!metrics) return;

    const progress =
      metrics.maxScroll > 0 ? metrics.scrollTop / metrics.maxScroll : 0;
    const clampedProgress = Math.max(0, Math.min(1, progress));
    const thumbTop = clampedProgress * metrics.maxThumbTop;

    const baseOffset = -(metrics.scrollTop % COIL_PITCH);
    const activeOffset = -((metrics.scrollTop + thumbTop) % COIL_PITCH);

    if (coilsRef.current) {
      coilsRef.current.style.transform = `translate3d(0, ${baseOffset.toFixed(1)}px, 0)`;
    }

    if (thumbRef.current) {
      thumbRef.current.style.height = `${metrics.thumbHeight.toFixed(1)}px`;
      thumbRef.current.style.transform = `translate3d(0, ${thumbTop.toFixed(1)}px, 0)`;
    }

    if (thumbCoilsRef.current) {
      thumbCoilsRef.current.style.transform = `translate3d(0, ${activeOffset.toFixed(1)}px, 0)`;
    }

    if (trackRef.current) {
      trackRef.current.setAttribute(
        "aria-valuenow",
        String(Math.round(clampedProgress * 100)),
      );
    }
  }, [readMetrics]);

  const scheduleSync = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(applyVisuals);
  }, [applyVisuals]);

  useEffect(() => {
    const scrollEl = resolveScrollEl();
    if (!scrollEl) return;

    applyVisuals();

    const onScroll = () => scheduleSync();
    scrollEl.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", scheduleSync);

    const resizeObserver = new ResizeObserver(() => scheduleSync());
    resizeObserver.observe(scrollEl);
    if (scrollEl.firstElementChild) {
      resizeObserver.observe(scrollEl.firstElementChild);
    }
    if (trackRef.current) {
      resizeObserver.observe(trackRef.current);
    }

    return () => {
      scrollEl.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", scheduleSync);
      resizeObserver.disconnect();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [applyVisuals, scheduleSync, resolveScrollEl]);

  const scrubToClientY = (clientY: number, offsetWithinThumb: number) => {
    const scrollEl = resolveScrollEl();
    const trackEl = trackRef.current;
    const metrics = readMetrics();
    if (!scrollEl || !trackEl || !metrics || metrics.maxThumbTop <= 0) return;

    const trackRect = trackEl.getBoundingClientRect();
    const desiredTop = clientY - trackRect.top - offsetWithinThumb;
    const clampedTop = Math.max(0, Math.min(metrics.maxThumbTop, desiredTop));
    const ratio = clampedTop / metrics.maxThumbTop;
    scrollEl.scrollTop = ratio * metrics.maxScroll;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const trackEl = trackRef.current;
    const thumbEl = thumbRef.current;
    const metrics = readMetrics();
    if (!trackEl || !thumbEl || !metrics) return;

    e.preventDefault();
    trackEl.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    trackEl.classList.add("is-dragging");

    const thumbRect = thumbEl.getBoundingClientRect();
    const hitThumb =
      e.clientY >= thumbRect.top && e.clientY <= thumbRect.bottom;

    if (hitThumb) {
      dragOffsetYRef.current = e.clientY - thumbRect.top;
    } else {
      dragOffsetYRef.current = metrics.thumbHeight * 0.5;
      scrubToClientY(e.clientY, dragOffsetYRef.current);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    scrubToClientY(e.clientY, dragOffsetYRef.current);
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    trackRef.current?.classList.remove("is-dragging");
    if (trackRef.current?.hasPointerCapture(e.pointerId)) {
      trackRef.current.releasePointerCapture(e.pointerId);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const scrollEl = resolveScrollEl();
    if (!scrollEl || e.deltaY === 0) return;
    scrollEl.scrollTop += e.deltaY;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const scrollEl = resolveScrollEl();
    if (!scrollEl) return;

    const line = 72;
    const page = scrollEl.clientHeight * 0.8;
    const offsets = new Map([
      ["ArrowDown", line], ["ArrowUp", -line], ["PageDown", page], ["PageUp", -page],
      ["Home", -scrollEl.scrollTop], ["End", scrollEl.scrollHeight],
    ]);
    const movement = offsets.get(e.key);
    if (movement === undefined) return;
    e.preventDefault();
    scrollEl.scrollTop += movement;
  };

  return (
    <div
      ref={trackRef}
      className="bp-spiral-track"
      role="scrollbar"
      aria-controls="bp-workspace-scroll"
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      aria-label="Scroll notebook"
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onWheel={handleWheel}
      onKeyDown={handleKeyDown}
    >
      <svg className="bp-spiral-bg" width={TRACK_WIDTH} height="100%" aria-hidden="true">
        <defs>
          <linearGradient id={seamShadowId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(14, 14, 13, 0.13)" />
            <stop offset="100%" stopColor="rgba(14, 14, 13, 0)" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width={PAPER_LEFT} height="100%" fill="#0E0E0D" />
        <rect x={PAPER_LEFT} y="0" width="6" height="100%" fill={`url(#${seamShadowId})`} />
        <line
          x1={PAPER_LEFT}
          y1="0"
          x2={PAPER_LEFT}
          y2="100%"
          stroke="rgba(14, 14, 13, 0.2)"
          strokeWidth="1"
        />
      </svg>

      <div ref={flexWrapRef} className="bp-spiral-flex-wrap" aria-hidden="true">
        <div ref={coilsRef} className="bp-spiral-coils">
          <CoilStrip />
        </div>

        <div ref={thumbRef} className="bp-spiral-thumb">
          <svg
            className="bp-spiral-bg"
            width={TRACK_WIDTH}
            height="100%"
            aria-hidden="true"
          >
            <line
              x1={PAPER_LEFT}
              y1="0"
              x2={PAPER_LEFT}
              y2="100%"
              stroke="#D94E1F"
              strokeWidth="1.5"
              strokeOpacity="0.7"
            />
          </svg>

          <div ref={thumbCoilsRef} className="bp-spiral-thumb-coils">
            <CoilStrip active />
          </div>
        </div>
      </div>
    </div>
  );
};
