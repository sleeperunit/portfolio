import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  useMotionValue,
  useReducedMotion,
  useSpring,
  type MotionValue,
} from "framer-motion";

export const EASE_CARD: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SPRING_PARALLAX = { stiffness: 260, damping: 24, mass: 0.55 };
const COMPACT_MEDIA_QUERY = "(max-width: 900px)";

function useCompactLayout(): boolean {
  const [isCompact, setIsCompact] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia(COMPACT_MEDIA_QUERY).matches
      : false,
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia(COMPACT_MEDIA_QUERY);
    const onChange = (e: MediaQueryListEvent) => setIsCompact(e.matches);

    setIsCompact(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return isCompact;
}

function useCardElevation(
  listRef: React.RefObject<HTMLDivElement>,
  activeId: string | null,
  smoothY: MotionValue<number>,
): void {
  useEffect(() => {
    if (activeId === null) return;
    const card = listRef.current?.querySelector<HTMLElement>(
      ".bp-stack-row-wrap.is-active .bp-stack-card",
    );
    if (!card) return;

    const syncHeight = (offsetY: number) => {
      card.style.setProperty("--bp-card-parallax-y", `${offsetY}px`);
    };
    syncHeight(smoothY.get());
    const unsubscribe = smoothY.on("change", syncHeight);
    return () => {
      unsubscribe();
      card.style.removeProperty("--bp-card-parallax-y");
    };
  }, [activeId, listRef, smoothY]);
}

export interface HoverCardListControls {
  listRef: React.RefObject<HTMLDivElement>;
  activeId: string | null;
  isCompact: boolean;
  reducedMotion: boolean;
  smoothX: MotionValue<number>;
  smoothY: MotionValue<number>;
  clearAll: () => void;
  getWrapProps: (id: string) => {
    onMouseEnter: () => void;
    onMouseLeave: () => void;
    onFocus: () => void;
    onBlur: (e: React.FocusEvent<HTMLElement>) => void;
  };
  getButtonProps: (
    id: string,
    isActive: boolean,
  ) => {
    type: "button";
    className: "bp-stack-row";
    "aria-expanded": boolean;
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => void;
    onMouseMove: (e: React.MouseEvent<HTMLButtonElement>) => void;
    onClick: () => void;
  };
}

export function useHoverCardList(): HoverCardListControls {
  const reducedMotion = useReducedMotion() ?? false;
  const isCompact = useCompactLayout();
  const listRef = useRef<HTMLDivElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, SPRING_PARALLAX);
  const smoothY = useSpring(rawY, SPRING_PARALLAX);

  const activeId = isCompact ? pinnedId : hoveredId ?? pinnedId;
  useCardElevation(listRef, isCompact || reducedMotion ? null : activeId, smoothY);

  const clearAll = useCallback(() => {
    setHoveredId(null);
    setPinnedId(null);
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") clearAll();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (isCompact) return;
      if (listRef.current && !listRef.current.contains(e.target as Node)) {
        setPinnedId(null);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isCompact, clearAll]);

  const handleRowMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion || isCompact) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    rawX.set(nx * 12);
    rawY.set(ny * 6);
  };

  const getWrapProps = (id: string) => ({
    onMouseEnter: () => {
      if (isCompact) return;
      lastPointerTypeRef.current = "mouse";
      rawX.set(0);
      rawY.set(0);
      setHoveredId(id);
    },
    onMouseLeave: () => {
      if (isCompact) return;
      rawX.set(0);
      rawY.set(0);
      setHoveredId((cur) => (cur === id ? null : cur));
    },
    onFocus: () => {
      if (!isCompact) setHoveredId(id);
    },
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      if (isCompact) return;
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
        setHoveredId((cur) => (cur === id ? null : cur));
      }
    },
  });

  const getButtonProps = (id: string, isActive: boolean) => ({
    type: "button" as const,
    className: "bp-stack-row" as const,
    "aria-expanded": isActive,
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      lastPointerTypeRef.current = e.pointerType;
    },
    onMouseMove: handleRowMouseMove,
    onClick: () => {
      if (isCompact || lastPointerTypeRef.current !== "mouse") {
        setPinnedId((cur) => (cur === id ? null : id));
      }
    },
  });

  return {
    listRef,
    activeId,
    isCompact,
    reducedMotion,
    smoothX,
    smoothY,
    clearAll,
    getWrapProps,
    getButtonProps,
  };
}
