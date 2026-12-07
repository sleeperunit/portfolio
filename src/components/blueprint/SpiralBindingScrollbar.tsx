import React, { useCallback, useEffect, useId, useRef } from "react";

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

const COIL_PITCH = 28;
const MIN_THUMB_HEIGHT = 56;
const MAX_THUMB_HEIGHT = 180;

const COIL_BODY_PATH =
  "M 5.6 11.2 C 11.6 5.9, 20.9 5.9, 26.8 11.2 L 26.8 17.2 C 20.9 11.9, 11.6 11.9, 5.6 17.2 Z";
const COIL_SHADOW_FAR_PATH =
  "M 7.2 13.8 C 13.0 8.8, 22.0 8.8, 28.0 13.8 L 28.0 20.0 C 22.0 15.0, 13.0 15.0, 7.2 20.0 Z";
const COIL_SHADOW_NEAR_PATH =
  "M 6.2 12.6 C 12.1 7.5, 21.3 7.5, 27.3 12.6 L 27.3 18.4 C 21.3 13.3, 12.1 13.3, 6.2 18.4 Z";
const COIL_CREST_PATH = "M 6.6 11.4 C 12.1 6.7, 20.4 6.7, 25.8 11.4";
const COIL_UNDERSIDE_PATH = "M 6.0 16.9 C 11.8 11.8, 20.7 11.8, 26.4 16.9";

export const SpiralBindingScrollbar: React.FC<SpiralBindingScrollbarProps> = ({
  scrollRef,
  scrollTarget = null,
  pulse = null,
}) => {
  const uid = useId().replace(/:/g, "");
  const basePatternId = `bp-spiral-base-${uid}`;
  const activePatternId = `bp-spiral-active-${uid}`;
  const seamShadowId = `bp-spiral-seam-${uid}`;
  const baseCoilGradId = `bp-spiral-coil-${uid}`;
  const activeCoilGradId = `bp-spiral-active-coil-${uid}`;

  const trackRef = useRef<HTMLDivElement>(null);
  const flexWrapRef = useRef<HTMLDivElement>(null);
  const coilsRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const thumbCoilsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = flexWrapRef.current;
    if (!pulse || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const anim =
      pulse.kind === "attach"
        ? el.animate(
            [
              { transform: "translate3d(0, 0, 0)", offset: 0 },
              { transform: "translate3d(0, 0, 0)", offset: 0.42 },
              { transform: "translate3d(-1px, 2.2px, 0)", offset: 0.76 },
              { transform: "translate3d(0, -0.4px, 0)", offset: 0.9 },
              { transform: "translate3d(0, 0, 0)", offset: 1 },
            ],
            { duration: 560, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          )
        : el.animate(
            [
              { transform: "translate3d(0, 0, 0)", offset: 0 },
              { transform: "translate3d(2.6px, -1.5px, 0)", offset: 0.22 },
              { transform: "translate3d(-0.6px, 0.5px, 0)", offset: 0.52 },
              { transform: "translate3d(0, 0, 0)", offset: 1 },
            ],
            { duration: 500, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          );

    return () => {
      anim.cancel();
    };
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

    let handled = true;
    if (e.key === "ArrowDown") scrollEl.scrollTop += 72;
    else if (e.key === "ArrowUp") scrollEl.scrollTop -= 72;
    else if (e.key === "PageDown") {
      scrollEl.scrollTop += scrollEl.clientHeight * 0.8;
    } else if (e.key === "PageUp") {
      scrollEl.scrollTop -= scrollEl.clientHeight * 0.8;
    } else if (e.key === "Home") {
      scrollEl.scrollTop = 0;
    } else if (e.key === "End") {
      scrollEl.scrollTop = scrollEl.scrollHeight;
    } else {
      handled = false;
    }

    if (handled) e.preventDefault();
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
      <svg className="bp-spiral-bg" width="34" height="100%" aria-hidden="true">
        <defs>
          <linearGradient id={seamShadowId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(14, 14, 13, 0.13)" />
            <stop offset="100%" stopColor="rgba(14, 14, 13, 0)" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="16" height="100%" fill="#0E0E0D" />
        <rect x="16" y="0" width="6" height="100%" fill={`url(#${seamShadowId})`} />
        <line
          x1="16"
          y1="0"
          x2="16"
          y2="100%"
          stroke="rgba(14, 14, 13, 0.2)"
          strokeWidth="1"
        />
      </svg>

      <div ref={flexWrapRef} className="bp-spiral-flex-wrap" aria-hidden="true">
        <div ref={coilsRef} className="bp-spiral-coils">
          <svg className="bp-spiral-svg" width="34" height="100%">
            <defs>
              <linearGradient id={baseCoilGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7A736A" />
                <stop offset="26%" stopColor="#5F5A53" />
                <stop offset="64%" stopColor="#363430" />
                <stop offset="100%" stopColor="#1D1C1A" />
              </linearGradient>
              <pattern
                id={basePatternId}
                width="34"
                height={COIL_PITCH}
                patternUnits="userSpaceOnUse"
              >
                <circle
                  cx="6"
                  cy="14"
                  r="3"
                  fill="#060605"
                  stroke="rgba(244, 239, 230, 0.18)"
                  strokeWidth="0.85"
                />
                <path
                  d={COIL_SHADOW_FAR_PATH}
                  fill="rgba(14, 14, 13, 0.11)"
                />
                <path
                  d={COIL_SHADOW_NEAR_PATH}
                  fill="rgba(14, 14, 13, 0.12)"
                />
                <path d={COIL_BODY_PATH} fill={`url(#${baseCoilGradId})`} />
                <path
                  d={COIL_UNDERSIDE_PATH}
                  stroke="#121210"
                  strokeWidth="0.7"
                  strokeOpacity="0.65"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d={COIL_CREST_PATH}
                  stroke="#F4EFE6"
                  strokeWidth="0.8"
                  strokeOpacity="0.42"
                  strokeLinecap="round"
                  fill="none"
                />
              </pattern>
            </defs>
            <rect width="34" height="100%" fill={`url(#${basePatternId})`} />
          </svg>
        </div>

        <div ref={thumbRef} className="bp-spiral-thumb">
          <svg
            className="bp-spiral-bg"
            width="34"
            height="100%"
            aria-hidden="true"
          >
            <line
              x1="16"
              y1="0"
              x2="16"
              y2="100%"
              stroke="#D94E1F"
              strokeWidth="1.5"
              strokeOpacity="0.7"
            />
          </svg>

          <div ref={thumbCoilsRef} className="bp-spiral-thumb-coils">
            <svg className="bp-spiral-svg" width="34" height="100%">
              <defs>
                <linearGradient id={activeCoilGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EC6F43" />
                  <stop offset="28%" stopColor="#D94E1F" />
                  <stop offset="70%" stopColor="#A23612" />
                  <stop offset="100%" stopColor="#6F240B" />
                </linearGradient>
                <pattern
                  id={activePatternId}
                  width="34"
                  height={COIL_PITCH}
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d={COIL_SHADOW_FAR_PATH}
                    fill="rgba(14, 14, 13, 0.1)"
                  />
                  <path
                    d={COIL_SHADOW_NEAR_PATH}
                    fill="rgba(14, 14, 13, 0.12)"
                  />
                  <path d={COIL_BODY_PATH} fill={`url(#${activeCoilGradId})`} />
                  <path
                    d={COIL_UNDERSIDE_PATH}
                    stroke="#4A1706"
                    strokeWidth="0.7"
                    strokeOpacity="0.6"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d={COIL_CREST_PATH}
                    stroke="#F4EFE6"
                    strokeWidth="0.8"
                    strokeOpacity="0.48"
                    strokeLinecap="round"
                    fill="none"
                  />
                </pattern>
              </defs>
              <rect width="34" height="100%" fill={`url(#${activePatternId})`} />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
